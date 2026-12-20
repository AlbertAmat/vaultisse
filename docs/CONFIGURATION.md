# Configuration

Vaultisse can be configured in two ways. **You can mix them**, and the admin panel is the easiest.

| | Admin panel | Environment variables |
|---|---|---|
| Where | A web page, on its own port (`http://localhost:3001`) | The `.env` file (or your container's environment) |
| Changing a value | Edit, press Save. No restart | Edit the file, restart the container |
| Email, registration, single sign-on, API keys, limits, notifications, retention | Yes, with a setup guide | Yes |
| Database connection, secrets, ports, proxy | No: needed before the panel can start | Yes (only these are required) |
| Secrets (SMTP password, API keys) | Stored encrypted, shown as "set" | Plain text in the file |
| Test buttons (send a test email, check an API key) | Yes | No |
| Best for | Almost everyone | Automation, Kubernetes, reproducible deployments |

## Option 1: the admin panel (easiest)

Put the handful of variables that must exist before the database can be reached in `.env`, switch the panel on,
and set everything else in your browser.

```bash
cp .env.minimal.example .env        # fill in DB_PASSWORD, JWT_SECRET, SETTINGS_ENCRYPTION_KEY (openssl rand -hex 32)
docker compose up -d
docker compose logs app             # the first admin's username and password are printed here, once
```

The file contains the minimum, and the important line is `ADMIN_ENABLED=true`:

```dotenv
DB_NAME=vaultisse
DB_USER=vaultisse
DB_PASSWORD=<openssl rand -hex 24>
JWT_SECRET=<openssl rand -hex 32>
SETTINGS_ENCRYPTION_KEY=<openssl rand -hex 32>
FRONT_END_URL=http://localhost:3000     # the address your users open
ADMIN_ENABLED=true                      # turns the admin panel on
ADMIN_URL=http://localhost:3001         # the address the panel is opened at
```

1. Open `ADMIN_URL`. Sign in with the generated `admin@vaultisse.local` and the password from the logs.
2. Choose a new password and set up two-factor authentication (an authenticator app). Both are mandatory.
3. A **setup guide** opens: email (with a *Send a test email* button), registration, single sign-on, notifications.
   Skip what you don't need, everything can be changed later under **Settings**.

<p align="center"><img src="images/admin/04-setup-guide.png" alt="The admin panel's setup guide" width="70%"></p>

The panel is published on `127.0.0.1` only. To reach it from elsewhere, prefer a VPN or an SSH tunnel (`ssh -L 3001:127.0.0.1:3001 your-server`).
If you do put it behind a reverse proxy, give it its own domain (for example `adm.example.com`) pointing at the admin port, set
`TRUST_PROXY=true`, and limit it with `ADMIN_ALLOWED_IPS`. Everything the panel can do is described in **[docs/ADMIN.md](ADMIN.md)**.

## Option 2: environment variables

Everything can also be set in `.env` (or the container's environment), which is how Vaultisse worked before the
panel existed and still works if you never turn the panel on. [`.env.example`](../.env.example) lists every variable
with a comment. In short:

| Needed to start | Meaning |
|---|---|
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` (and `DB_HOST`, `DB_PORT` outside Docker) | The PostgreSQL connection |
| `JWT_SECRET` | Signs sessions. `openssl rand -hex 32` |
| `FRONT_END_URL` | The address users open (CORS, security headers, links in emails) |

| Optional, by topic | Variables |
|---|---|
| Email (verification links, notifications) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` |
| Who can register | `REGISTRATION_ENABLED`, `REGISTRATION_REQUIRES_APPROVAL` |
| Single sign-on | `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI`, `SSO_ONLY` |
| Book lookup | `GOOGLE_BOOKS_API_KEY`, `LIBRARYTHING_API_KEY` |
| Upload limits | `MAX_EBOOK_FILE_SIZE_MB`, `MAX_IMPORT_FILE_SIZE_MB` |
| Inactive accounts | `ACCOUNT_INACTIVITY_DAYS`, `ACCOUNT_DELETION_NOTICE_DAYS` |
| Running behind a proxy / over HTTP | `TRUST_PROXY`, `ALLOW_HTTP` |
| Admin panel | `ADMIN_ENABLED`, `ADMIN_PORT`, `ADMIN_URL`, `ADMIN_ALLOWED_IPS`, `SETTINGS_ENCRYPTION_KEY` |

## Which one wins

If you use both, **the admin panel wins**: for every setting the value used is what is saved in the panel, then the
environment variable, then the built-in default. At every start the container prints a table that shows, for each
setting, the value from the environment, the value from the panel and which one is applied, so you can see at a glance
why an environment variable is being ignored. Each setting in the panel says the same on its own field, and a
*Danger zone* (confirmed with a code sent by email) clears everything saved in the panel to go back to the
environment variables.

```
SETTING                  ENV VAR          ADMIN PANEL      APPLIED      NOTE
SMTP_HOST                smtp.old.com     smtp.new.com     admin panel  env var IGNORED (the admin panel overrides it)
REGISTRATION_ENABLED     true             -                env var
```
