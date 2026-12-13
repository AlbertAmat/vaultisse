/**
 * The settings that can be edited from the admin portal. Each `key` is the name of the env var it
 * overrides, so the rest of the server keeps reading "env-shaped" configuration: an override simply
 * takes the env var's place (see SettingsService.effectiveEnv). Anything not listed here - the
 * database connection, ports, JWT secret, proxy trust, CSP - stays env-only because it is needed
 * before the database is reachable or only takes effect at start-up.
 */
export type SettingType = "string" | "number" | "boolean" | "secret" | "select";

/**
 * Description of one setting that can be edited in the admin portal.
 */
export interface SettingDefinition {
    /** Env var name this setting overrides. */
    key: string;
    /** Group the setting is listed under. */
    group: SettingGroupId;
    /** Short name shown in the form. */
    label: string;
    /** Help text under the field. */
    description: string;
    /** How the field is edited and validated. */
    type: SettingType;
    /** Allowed values for `select`. */
    options?: string[];
    /** Shown when neither the database nor the env var provides a value. */
    defaultValue?: string;
    /** Smallest allowed value for `number`. */
    min?: number;
    /** A secret the portal can check against its provider (see ApiKeyTester). */
    testable?: boolean;
}

/**
 * Ids of the groups the settings page is divided into.
 */
export type SettingGroupId = "security" | "notifications" | "email" | "registration" | "sso" | "metadata" | "limits" | "inactivity" | "retention" | "logging" | "admin";

/**
 * The groups with the heading and explanation shown on the settings page, in display order.
 */
export const SETTING_GROUPS: {id: SettingGroupId; label: string; description: string}[] = [
    {id: "email", label: "Email (SMTP)", description: "Outgoing mail for verification links and notifications. Leave host and from empty to run without email."},
    {id: "registration", label: "Registration", description: "Who can create an account on this installation."},
    {id: "sso", label: "Single sign-on (OIDC)", description: "Sign in through an identity provider such as Authentik or Keycloak. Issuer, client id, client secret and redirect URI are all required to turn it on."},
    {id: "metadata", label: "API keys", description: "Keys for the services that look up book details and covers by ISBN. Each one can be tested before you save it."},
    {id: "limits", label: "Upload limits", description: "Largest files users can upload."},
    {id: "inactivity", label: "Inactive accounts", description: "Permanently deletes accounts nobody has used for a while. Leave the days empty to never delete."},
    {id: "logging", label: "Logging", description: "What the server log file contains and how large it may grow. See docs/LOGGING.md."},
    {id: "retention", label: "Data retention", description: "How long each kind of log is kept. Edited on the Data retention page."},
    {id: "security", label: "Automatic IP blocking", description: "Blocks an address that keeps failing to sign in. Edited on the Security page."},
    {id: "notifications", label: "Admin notifications", description: "Which events email the admins. Edited on the Notifications page."},
    {id: "admin", label: "Admin portal", description: "Behaviour of the portal itself."},
];

/**
 * Every setting the admin portal can change; each one overrides the environment variable of the
 * same name.
 */
export const SETTINGS_CATALOG: SettingDefinition[] = [
    {key: "SMTP_HOST", group: "email", label: "SMTP host", description: "Mail server, e.g. smtp.example.com.", type: "string"},
    {key: "SMTP_PORT", group: "email", label: "SMTP port", description: "Usually 587 (STARTTLS) or 465 (TLS).", type: "number", defaultValue: "587", min: 1},
    {key: "SMTP_SECURE", group: "email", label: "Use TLS from the start", description: "Enable for port 465. Defaults to on only for port 465.", type: "select", options: ["", "true", "false"]},
    {key: "SMTP_REQUIRE_TLS", group: "email", label: "Require STARTTLS", description: "Refuse to send without STARTTLS. Defaults to on when a user name is set.", type: "select", options: ["", "true", "false"]},
    {key: "SMTP_USER", group: "email", label: "SMTP user", description: "Leave empty if the server needs no login.", type: "string"},
    {key: "SMTP_PASSWORD", group: "email", label: "SMTP password", description: "Stored encrypted.", type: "secret"},
    {key: "SMTP_FROM", group: "email", label: "Sender address", description: "e.g. Vaultisse <library@example.com>.", type: "string"},

    {key: "REGISTRATION_ENABLED", group: "registration", label: "Allow registration", description: "Turn off once everyone who needs an account has one.", type: "boolean", defaultValue: "true"},
    {key: "REGISTRATION_REQUIRES_APPROVAL", group: "registration", label: "Require admin approval", description: "New accounts stay disabled until approved under Users.", type: "boolean", defaultValue: "false"},

    {key: "OIDC_ISSUER", group: "sso", label: "Issuer URL", description: "The identity provider's issuer, used for discovery.", type: "string"},
    {key: "OIDC_CLIENT_ID", group: "sso", label: "Client id", description: "", type: "string"},
    {key: "OIDC_CLIENT_SECRET", group: "sso", label: "Client secret", description: "Stored encrypted.", type: "secret"},
    {key: "OIDC_REDIRECT_URI", group: "sso", label: "Redirect URI", description: "Exactly as registered at the provider, e.g. https://books.example.com/auth/oidc/callback.", type: "string"},
    {key: "OIDC_SCOPES", group: "sso", label: "Scopes", description: "", type: "string", defaultValue: "openid profile email"},
    {key: "OIDC_BUTTON_LABEL", group: "sso", label: "Button label", description: "Text of the login button.", type: "string", defaultValue: "Sign in with SSO"},
    {key: "OIDC_GROUPS_CLAIM", group: "sso", label: "Groups claim", description: "Claim listing the user's groups, mapped to vault roles.", type: "string", defaultValue: "groups"},
    {key: "OIDC_PERSONAL_VAULT", group: "sso", label: "Personal vault for new SSO users", description: "Give each new SSO user a library of their own.", type: "boolean", defaultValue: "true"},
    {key: "SSO_ONLY", group: "sso", label: "SSO only", description: "Switch password login and registration off. Ignored unless SSO is fully configured.", type: "boolean", defaultValue: "false"},

    {key: "GOOGLE_BOOKS_API_KEY", group: "metadata", label: "Google Books API key", description: "Optional extra source of book details. Without it Open Library and the national catalogs are still used. Create one in the Google Cloud console (Books API).", type: "secret", testable: true},
    {key: "LIBRARYTHING_API_KEY", group: "metadata", label: "LibraryThing dev key", description: "Optional third fallback for covers, used when Google Books and Open Library have none. Free with a LibraryThing account (librarything.com/services/keys.php).", type: "secret", testable: true},

    {key: "MAX_EBOOK_FILE_SIZE_MB", group: "limits", label: "Largest ebook file (MB)", description: "EPUB, PDF and Kindle uploads.", type: "number", defaultValue: "10", min: 1},
    {key: "MAX_IMPORT_FILE_SIZE_MB", group: "limits", label: "Largest import file (MB)", description: "Library import CSV/JSON.", type: "number", defaultValue: "10", min: 1},

    {key: "LOG_FORMAT", group: "logging", label: "Log format", description: "json writes one object per line for a SIEM; text writes plain lines.", type: "select", options: ["json", "text"], defaultValue: "json"},
    {key: "LOG_ACCESS", group: "logging", label: "Log successful requests", description: "Adds one line per API request, not only for errors.", type: "boolean", defaultValue: "false"},
    {key: "LOG_FAILED_USERNAMES", group: "logging", label: "Log usernames of failed sign-ins", description: "Helps spot password spraying. Turn off if you'd rather not record what was typed.", type: "boolean", defaultValue: "true"},
    {key: "LOG_MAX_SIZE_MB", group: "logging", label: "Rotate the log at (MB)", description: "0 = never rotate.", type: "number", defaultValue: "50", min: 0},
    {key: "LOG_MAX_FILES", group: "logging", label: "Rotated files to keep", description: "Older copies are deleted at the next rotation.", type: "number", defaultValue: "5", min: 1},

    {key: "ACCOUNT_INACTIVITY_DAYS", group: "inactivity", label: "Delete after (days)", description: "Permanently deletes inactive accounts, and libraries only they belong to.", type: "number", min: 1},
    {key: "ACCOUNT_DELETION_NOTICE_DAYS", group: "inactivity", label: "Warn before deletion (days)", description: "Needs email, and must be smaller than the days above. Empty = no warning.", type: "number", min: 1},

    {key: "ADMIN_AUTOBLOCK_ENABLED", group: "security", label: "Block addresses automatically", description: "Off by default. Private and local addresses are never blocked, nor ones that signed in successfully in the last 24 hours.", type: "boolean", defaultValue: "false"},
    {key: "ADMIN_AUTOBLOCK_THRESHOLD", group: "security", label: "Failed logins that trigger a block", description: "Failed sign-ins (users and admins) from one address within the window below.", type: "number", defaultValue: "20", min: 3},
    {key: "ADMIN_AUTOBLOCK_WINDOW_MIN", group: "security", label: "Window (minutes)", description: "How far back failed logins are counted.", type: "number", defaultValue: "10", min: 1},
    {key: "ADMIN_AUTOBLOCK_HOURS", group: "security", label: "Block for (hours)", description: "How long an automatic block lasts. You can unblock earlier.", type: "number", defaultValue: "24", min: 1},
    {key: "ADMIN_UPDATE_CHECK", group: "admin", label: "Check for new versions", description: "Asks GitHub for the latest release now and then, so the System page can say whether an update exists. Nothing about this installation is sent.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_USER_PENDING", group: "notifications", label: "A new account is waiting for approval", description: "Sent when someone registers while approval is required.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_SECURITY", group: "notifications", label: "Unusual security activity", description: "Many failed logins, lockouts or rate-limit hits in a short time, or failed admin logins.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_SECURITY_THRESHOLD", group: "notifications", label: "Security alert threshold", description: "Failed logins + lockouts + rate-limit hits within 10 minutes that count as unusual.", type: "number", defaultValue: "50", min: 1},
    {key: "ADMIN_NOTIFY_DATABASE", group: "notifications", label: "Database problems", description: "The database can't be reached, or it is running out of connections or space.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_DB_SIZE_MB", group: "notifications", label: "Database size limit (MB)", description: "Alert when the database grows past this size. Empty = no size alert.", type: "number", min: 1},
    {key: "ADMIN_NOTIFY_MAIL_FAILURES", group: "notifications", label: "Emails failing to send", description: "Five or more emails to users were refused by the mail server within an hour.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_DELETIONS", group: "notifications", label: "Accounts and vaults deleted", description: "A scheduled deletion was carried out, or failed.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_UPDATES", group: "notifications", label: "A new version is available", description: "Needs the version check (Settings > Admin portal).", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_STARTUP", group: "notifications", label: "The server started", description: "Sent on every start, including which database migrations were applied.", type: "boolean", defaultValue: "false"},
    {key: "ADMIN_NOTIFY_ANOMALY", group: "notifications", label: "Anomalies", description: "Sign-ins from a country never seen before, a burst of new accounts, or an admin signing in from a new country.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_NOTIFY_ANOMALY_SIGNUPS_PER_HOUR", group: "notifications", label: "New accounts per hour that count as a burst", description: "More sign-ups than this within an hour raises an anomaly alert.", type: "number", defaultValue: "20", min: 1},
    {key: "ADMIN_NOTIFY_DATA_REQUESTS", group: "notifications", label: "Data requests (GDPR)", description: "A request to access or erase personal data was logged, or its deadline is near.", type: "boolean", defaultValue: "true"},
    {key: "RETENTION_ACTIVITY_LOG_DAYS", group: "retention", label: "Sign-in and activity log (days)", description: "0 keeps it forever.", type: "number", defaultValue: "0", min: 0},
    {key: "RETENTION_SECURITY_EVENTS_DAYS", group: "retention", label: "Security events (days)", description: "0 keeps them forever.", type: "number", defaultValue: "30", min: 0},
    {key: "RETENTION_MAIL_LOG_DAYS", group: "retention", label: "Emails sent (days)", description: "0 keeps them forever.", type: "number", defaultValue: "90", min: 0},
    {key: "RETENTION_NOTIFICATIONS_DAYS", group: "retention", label: "Admin notifications (days)", description: "0 keeps them forever.", type: "number", defaultValue: "90", min: 0},
    {key: "RETENTION_WEBHOOK_DELIVERIES_DAYS", group: "retention", label: "Webhook deliveries (days)", description: "0 keeps them forever.", type: "number", defaultValue: "30", min: 0},
    {key: "RETENTION_JOB_RUNS_DAYS", group: "retention", label: "Background job history (days)", description: "0 keeps it forever.", type: "number", defaultValue: "30", min: 0},
    {key: "RETENTION_AUDIT_DAYS", group: "retention", label: "Audit trail (days)", description: "0 keeps it forever; otherwise at least 90.", type: "number", defaultValue: "0", min: 0},
    {key: "ADMIN_NOTIFY_JOBS", group: "notifications", label: "A background job failed", description: "A scheduled job (clean-up, reminders, deletions) ended with an error.", type: "boolean", defaultValue: "true"},
    {key: "ADMIN_PASSWORD_MAX_AGE_DAYS", group: "admin", label: "Admin password lifetime (days)", description: "An admin must choose a new password after this many days. 0 = passwords never expire.", type: "number", defaultValue: "60", min: 0},
    {key: "ADMIN_PASSWORD_WARN_DAYS", group: "admin", label: "Remind admins this many days before (every day)", description: "From this many days before a password expires, the admin gets an email every day and a notice at the top of the console. Needs email to be set up for the emails.", type: "number", defaultValue: "5", min: 0},
    {key: "ADMIN_DELETION_GRACE_DAYS", group: "admin", label: "Deletion grace period (days)", description: "Deleting an account or vault from the portal locks it out first and only deletes it after this many days, so it can be cancelled. 0 = delete immediately.", type: "number", defaultValue: "7", min: 0},
];

/**
 * Catalog entries by key, for fast lookups.
 */
const BY_KEY = new Map(SETTINGS_CATALOG.map((definition) => [definition.key, definition]));

/**
 * @param key Setting key.
 * @returns Its definition, or undefined for a key the portal doesn't manage.
 */
export function findSetting(key: string): SettingDefinition | undefined {
    return BY_KEY.get(key);
}
