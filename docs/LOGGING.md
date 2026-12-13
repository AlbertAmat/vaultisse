# Logging and SIEM integration (Wazuh)

Vaultisse writes a structured server log meant to be shipped to a security monitoring system.
Out of the box it is **one JSON object per line**, with security-relevant events (sign-ins, failed
logins, everything admins do, rate limiting, blocked addresses, error responses) in a consistent shape.
[`tools/wazuh/`](../tools/wazuh) has ready-made Wazuh rules and the agent snippet.

- [What is logged](#what-is-logged)
- [Record format](#record-format)
- [Settings](#settings)
- [Connecting Wazuh](#connecting-wazuh)
- [What the rules detect](#what-the-rules-detect)
- [Privacy](#privacy)

## What is logged

The file is `bookStorage.log` in `LOGGER_PATH` (the `app-logs` volume in Docker); the same lines go to
the container's stdout/stderr (`docker compose logs app`).

| `event.dataset` | `component` | What | Where it comes from |
| --- | --- | --- | --- |
| `vaultisse.auth` | `api` | User sign-ins and failures (`login`, `login_failed`, `logout`, `password_changed`), incl. second-factor failures and lockouts | `activity_log` |
| `vaultisse.admin` | `admin` | **Every admin portal action** (`user.disable`, `settings.update`, `auth.login`, `auth.login_failed`, `security.block_ip`, ...) | `admin_audit_log` |
| `vaultisse.security` | `api`/`admin` | `rate_limited`, `blocked_ip_hit` | rate limiters, the blocklist |
| `vaultisse.activity` | `api` | What signed-in users do, success **and** refusal: `ebook.download` / `upload` / `delete`, `library.import`, `book.delete`, `vault.create` / `update` / `delete` / `join` / `member_update` / `member_remove` / `sso_groups_update`, `account.register` / `email_verify` / `profile_update` / `delete` / `2fa_enable` / `2fa_disable` / `session_revoke`, `opds.token_create` / `token_revoke` | `audited()` route middleware |
| `vaultisse.opds` | `api` | Use of the OPDS feed, which is protected only by the secret in its URL: `feed`, `download`, `auth_failed` (wrong or revoked token). The token is never logged | OPDS controller |
| `vaultisse.http` | `api`/`admin` | Requests that ended in 4xx/5xx (always); every request with `LOG_ACCESS=true` | request middleware |
| *(none)* | | Startup, shutdown, crashes, job failures, mail failures: plain records with `message` and `log.level` | the server |

The database tables stay the source of truth (they feed the admin portal and are tamper-protected);
the log is a copy that leaves the host. A failed sign-in appears **once** (as `vaultisse.auth` or, for admins,
`vaultisse.admin`), and a request that has its own event (an audited action, an OPDS request, a rate-limit hit)
is **not** also written as a generic `vaultisse.http` error, so frequency rules don't count an attack twice.
`vaultisse.activity` records carry no request body, only identifiers and settings (the role granted, the
import's origin, which profile fields were sent); vault invite links and OPDS tokens are never written. Rate-limit events are logged even
while the admin portal is off.

## Record format

```json
{"@timestamp":"2026-12-11T14:03:22.418Z","log":{"level":"warn"},"message":"User sign-in failed (reason=locked) user=12 ip=203.0.113.9","event":{"kind":"event","dataset":"vaultisse.auth","category":"authentication","action":"login_failed","outcome":"failure","reason":"locked"},"component":"api","source":{"ip":"203.0.113.9"},"srcip":"203.0.113.9","user":{"id":"12","name":"bob@example.com","type":"user"},"service":{"name":"vaultisse","version":"1.4.0"},"host":{"name":"3f9a1c2b7d10"}}
```

Field names follow the Elastic Common Schema where one fits. `event.category` is `authentication`, `configuration` (admin), `intrusion_detection` (security), `web`, `iam` (activity) or `file` (downloads, uploads, imports).

| Field | Meaning |
| --- | --- |
| `@timestamp` | ISO 8601, UTC |
| `log.level` | `debug` `info` `warn` `error` (failures are `warn`, 5xx and crashes `error`) |
| `message` | Human-readable line; also what the admin portal's *Logs > Server* viewer shows |
| `event.dataset` / `event.category` / `event.action` / `event.outcome` / `event.reason` | What happened (see the table above); `outcome` is `success` or `failure` |
| `component` | `api` (the app) or `admin` (the admin portal) |
| `trace.id` | Request id: the same on every record written while one request is served (the sign-in event, the audit event and the error record), and returned to the client as the `X-Request-Id` response header. A reverse proxy's `X-Request-Id` is reused when `TRUST_PROXY=true`, so one id can run through proxy and app logs |
| `source.geo.country_iso_code` | Country a trusted CDN reports (Cloudflare's `CF-IPCountry`), only when `TRUST_PROXY=true`. Absent otherwise: Vaultisse does no GeoIP of its own on user sign-ins |
| `source.ip` and `srcip` | Client address. `srcip` is the same value at the top level because that is the name the Wazuh JSON decoder uses for the source address (needed for `<same_source_ip/>` and active response). Behind a proxy set `TRUST_PROXY=true`, or this is the proxy's address |
| `user.id` / `user.name` / `user.type` | Who: an account (`user`) or an administrator (`admin`, name = email). For a failed login `user.name` is what was typed |
| `entity.type` / `entity.id` / `entity.label` | What an admin action was done to |
| `http.request.method` / `url.path` / `http.response.status_code` / `http.duration_ms` / `user_agent.original` | For `vaultisse.http` and `vaultisse.security` records. The path has no query string |
| `details` | Extra context of an audit entry. Values under keys that look like secrets (`password`, `token`, `secret`, `key`, `cookie`, ...) are replaced by `[redacted]`, long strings are cut |
| `service.name` / `service.version` / `host.name` | Always set; `service.name` is `vaultisse` |

Because it is JSON, a user cannot forge a log line by putting a newline in a username or a path: it is escaped.
Messages are cut at 16,000 characters.

## Settings

All optional; set them in `.env`, then recreate the `app` container. With the admin portal on, the five `LOG_*`
variables can also be changed under **Settings > Logging**, which applies them at once and wins over `.env`.

| Variable | Default | Effect |
| --- | --- | --- |
| `LOG_FORMAT` | `json` | `text` brings back the older `[time] [LEVEL]: message` lines (structured fields are then not written) |
| `LOG_ACCESS` | `false` | Also log successful API/admin/OPDS requests (not static files, not the health check) |
| `LOG_MAX_SIZE_MB` | `50` | Rotate the file at this size; `0` = never |
| `LOG_MAX_FILES` | `5` | Rotated copies kept (`bookStorage.log.1` newest ... `.5`) |
| `LOG_FAILED_USERNAMES` | `true` | Write the typed username of a failed sign-in |
| `DEBUG_LOGGING` | `false` | Verbose tracing; can contain personal data, keep off |
| `TRUST_PROXY` | `false` | Needed for the real client address behind a reverse proxy or tunnel |

Rotation is by rename, which the Wazuh agent follows.

## Connecting Wazuh

Assumes a running Wazuh manager and an agent on the host that runs Vaultisse.

**1. Get the log file onto the host.** By default it lives in a Docker named volume. The simplest way to read it
is a bind mount; in `docker-compose.yml` replace `app-logs:/app/logs` with a host folder the container user
(`node`, uid 1000) can write:

```yaml
    volumes:
      - /srv/vaultisse/logs:/app/logs
```
```bash
sudo mkdir -p /srv/vaultisse/logs && sudo chown 1000:1000 /srv/vaultisse/logs
```

(Or keep the named volume and point the agent at `/var/lib/docker/volumes/<project>_app-logs/_data/bookStorage.log`.)

**2. Tell the agent to read it.** Add [`tools/wazuh/ossec-localfile.xml`](../tools/wazuh/ossec-localfile.xml) to the
agent's `/var/ossec/etc/ossec.conf` (`<log_format>json</log_format>` is the important part), then:

```bash
sudo systemctl restart wazuh-agent
```

**3. Add the rules on the manager.**

```bash
sudo cp tools/wazuh/vaultisse_rules.xml /var/ossec/etc/rules/vaultisse_rules.xml
sudo chown wazuh:wazuh /var/ossec/etc/rules/vaultisse_rules.xml
sudo /var/ossec/bin/wazuh-analysisd -t && sudo systemctl restart wazuh-manager
```

**4. Check it.** Sign in with a wrong password a few times and look for rule `100111` (then `100112`) in
*Threat Hunting*, or paste a log line into `sudo /var/ossec/bin/wazuh-logtest`. Alerts show the fields under
`data.*` (for example `data.event.action`, `data.srcip`, `data.user.name`).

**Optional: block attackers.** Rules `100112`, `100133`, `100151` and `100162` carry a source address, so they can
trigger an [active response](https://documentation.wazuh.com/current/user-manual/capabilities/active-response/index.html)
such as `firewall-drop`. Note that traffic to a Docker-published port bypasses the host's normal `INPUT` chain, so
a plain `firewall-drop` may not stop it; use a rule in `DOCKER-USER`, or block at the reverse proxy / Cloudflare.
Vaultisse's own automatic blocker (admin portal, *Security*) works independently of Wazuh.

Wazuh can also watch the rest of the stack, which does not depend on Vaultisse: file integrity of the compose
folder and `.env`, the Docker daemon, SSH logins on the host, and the PostgreSQL logs.

## What the rules detect

Rule ids `100100`-`100199` ([`vaultisse_rules.xml`](../tools/wazuh/vaultisse_rules.xml)):

| Rule | Level | Detects |
| --- | --- | --- |
| 100111 / **100112** | 5 / **10** | A failed user sign-in / 8 from one address within 2 minutes (brute force, spraying) |
| 100113 | 8 | Sign-in refused because the account is locked |
| 100114 | 5 | A user changed their password |
| 100110 / 100115 | 3 | User sign-in / sign-out (for the audit trail) |
| 100131 | 5 | An administrator signed in |
| 100132 / **100133** | 8 / **12** | A failed admin sign-in / 3 from one address within 5 minutes |
| 100134 | 10 | An administrator signed in from a country not seen before |
| 100135 | 8 | Sensitive admin changes: admins created/changed/removed, 2FA, settings, webhooks, deletions, data exports/erasure |
| 100136 | 7 | Security controls changed: IP blocked/unblocked, lockout cleared, session revoked |
| 100150 / **100151** | 6 / **10** | A rate-limited request / 15 within a minute from one address |
| 100152 / 100153 | 6 / 9 | A request from a blocked address / 10 within a minute |
| 100161 / **100162** | 4 / **10** | A 401/403 response / 20 within a minute from one address |
| 100163 / **100164** | 3 / **9** | A 404 / 30 within a minute from one address (scanner) |
| 100165 | 7 | A 5xx server error |
| 100166 | 8 | Any 401/403 on the **admin portal** |
| 100171 / **100172** | 5 / **9** | A user action refused or failed (opening a file or vault that isn't theirs) / 10 within a minute from one address |
| 100173 / **100174** | 3 / **9** | An ebook downloaded / 20 by one account within 5 minutes (possible data theft) |
| 100175 | 5 | A library imported from CSV |
| 100176 | 6 | Vault deleted, member role changed or removed, SSO groups changed, ebook uploaded or deleted |
| 100177 / **100178** | 3 / **10** | A book deleted / 15 by one account within a minute (mass deletion) |
| 100179 | 8 | A user turned two-factor authentication off |
| 100180 | 6 | Account deleted, 2FA enabled, session revoked, email verified |
| 100181 / **100182** | 3 / **8** | An account registered / 5 from one address within 5 minutes (sign-up flood) |
| 100183 / **100184** | 5 / **9** | A vault invite link refused / 5 within 2 minutes from one address (guessing invite codes) |
| 100186 / **100187** | 6 / **10** | An OPDS request with an unknown or revoked token / 10 within a minute from one address (token guessing) |
| 100188 / **100189** | 3 / **9** | A file downloaded through the OPDS feed / 30 by one token within 5 minutes (leaked token or scraping) |
| 100190 | 7 | Any other `error` the server logs |

Thresholds are starting points: edit `frequency` and `timeframe` to your traffic. Rules `100161`-`100166` need
the request records: 4xx/5xx are always logged, successful requests only with `LOG_ACCESS=true`. The
per-account rules (`100174`, `100178`, `100189`) correlate on `user.id` with `<same_field>`; check them with
`wazuh-logtest` on your Wazuh version.

**Impossible travel and unusual countries.** Vaultisse keeps no per-user location history, so this is done on
the Wazuh side. Behind Cloudflare each user sign-in carries `source.geo.country_iso_code`; otherwise enable
Wazuh's GeoIP enrichment on `srcip`. Then alert on a `vaultisse.auth` / `login` from a country outside the ones
your users live in (a [CDB list](https://documentation.wazuh.com/current/user-manual/ruleset/cdb-list.html) of
allowed countries works well), or on the same `user.id` signing in from two countries within minutes. (The
admin portal already does this itself for administrators: rule `100134`.)

**Following one incident.** Every record has `trace.id`. Take it from a user's error report (the `X-Request-Id`
response header), a proxy log, or any alert, and search for it in the Wazuh dashboard to see every record that
request produced.

## Privacy

The log holds IP addresses, user ids, and (for failed sign-ins) the typed username; admin records hold the
administrator's email. Request bodies, passwords, second-factor codes, query strings and the OPDS secret URL
token are never logged. Treat the log and the SIEM that receives it as personal data: it falls under the same
retention rules as the rest of your installation. Set `LOG_FAILED_USERNAMES=false` if you don't want typed
usernames in it (people do sometimes type a password into the username box).
