/**
 * Wire types of the admin portal API (`/api/admin/*`, see server/src/admin/). Dates arrive as ISO strings.
 * Everything here is metadata about the installation: there is deliberately no type for a vault's content.
 */

export type AdminRole = "superadmin" | "readonly";

/**
 * The signed-in admin, as returned by `GET /auth/me`.
 */
export interface IAdminSelf {
    /** Admin id. */
    id: number;
    /** Login email. */
    email: string;
    /** Display name. */
    name: string;
    /** Permission level. */
    role: AdminRole;
    /** The admin must choose a new password before anything else (generated first admin, or created by another admin). */
    mustChangePassword: boolean;
    /** Until when dangerous actions are unlocked by a fresh password + code check; null when locked. */
    reauthUntil: string | null;
    /** The password is past its lifetime: like a generated one, it must be replaced before anything else. */
    passwordExpired: boolean;
    /** When the password expires; null when passwords never expire. */
    passwordExpiresAt: string | null;
    /** Whole days left (0 or less once expired); null when passwords never expire. */
    passwordDaysLeft: number | null;
    /** Inside the reminder window: the console shows a notice. */
    passwordExpiryWarning: boolean;
}

/**
 * An admin account as listed on the Administrators page.
 */
export interface IAdminUser {
    /** Admin id. */
    id: number;
    /** Login email. */
    email: string;
    /** Display name. */
    name: string;
    /** Permission level. */
    role: AdminRole;
    /** Whether the admin is blocked from signing in. */
    disabled: boolean;
    /** Whether the admin must set a new password at the next sign-in. */
    mustChangePassword: boolean;
    /** Whether two-factor is set up. */
    totpEnabled: boolean;
    /** When the account was created (ISO timestamp). */
    createdDate: string;
    /** Last successful sign-in (ISO timestamp), or null if none. */
    lastLoginDate: string | null;
    /** When the password expires (ISO timestamp), or null when passwords never expire. */
    passwordExpiresAt: string | null;
    /** Whole days left until then (0 or less once expired), or null. */
    passwordDaysLeft: number | null;
    /** Whether the password is past its lifetime. */
    passwordExpired: boolean;
}

/**
 * A page of a list, with the paging details.
 */
export interface IPaged<T> {
    /** The rows of the requested page. */
    items: T[];
    /** Number of rows over all pages. */
    total: number;
    /** The page number (starting at 1). */
    page: number;
    /** Rows per page. */
    pageSize: number;
}

// --- Login ---------------------------------------------------------------------------------------

/** What the second login step is: enter a code, or set two-factor up first. */
export type AdminLoginStep = "totp" | "enroll";

/**
 * What the console needs to enrol an authenticator app.
 */
export interface IEnrollStart {
    /** Shared secret, for typing it in by hand. */
    secret: string;
    /** `otpauth://` link the QR code encodes. */
    otpauthUrl: string;
    /** PNG data URL of the QR code. */
    qrCode: string;
}

/**
 * The answer to confirming the enrolment.
 */
export interface IEnrollConfirm {
    /** The admin who is now signed in. */
    admin: Pick<IAdminSelf, "id" | "email" | "name" | "role">;
    /** One-time backup codes, shown once. */
    backupCodes: string[];
}

// --- Settings ------------------------------------------------------------------------------------

export type SettingType = "string" | "number" | "boolean" | "secret" | "select";
/**
 * Where the value of a setting in force comes from: the console (`database`), an environment
 * variable (`env`) or the built-in default.
 */
export type SettingSource = "database" | "env" | "default";

/**
 * One setting of the settings page.
 */
export interface ISetting {
    /** The env var name this setting overrides. */
    key: string;
    /** Short name shown in the form. */
    label: string;
    /** Help text under the field. */
    description: string;
    /** How the field is edited. */
    type: SettingType;
    /** Allowed values of a `select` setting, otherwise null. */
    options: string[] | null;
    /** Current value; always null for secrets, which are never sent back. */
    value: string | null;
    /** Whether a value is set (the only thing known about a secret). */
    isSet: boolean;
    /** Where the value in force comes from. */
    source: SettingSource;
    /** The value used when nothing else is set. */
    defaultValue: string | null;
    /** Whether the key can be tested against its provider (`POST /settings/test-key`). */
    testable: boolean;
    /** The environment variable is also set; it is ignored while a value is saved in the console. */
    envSet: boolean;
    /** The env var's value; null when not set, and always null for secrets. */
    envValue: string | null;
    /** A stored secret that can't be decrypted any more (the encryption key changed): enter it again. */
    unreadable: boolean;
}

/**
 * A group of related settings.
 */
export interface ISettingGroup {
    /** Group id. */
    id: string;
    /** Heading of the group. */
    label: string;
    /** What the group controls. */
    description: string;
    /** The settings of the group. */
    items: ISetting[];
}

/** A string sets the value, `null` goes back to the env var / default. */
export type SettingChanges = Record<string, string | null>;

/**
 * Basic runtime information shown on the System page.
 */
export interface ISystemInfo {
    /** This installation's permanent random id. */
    instanceUuid: string;
    /** Version of Vaultisse (`dev` for a development build). */
    version: string;
    /** Version of Node.js the server runs on. */
    node: string;
    /** Seconds since the process started. */
    uptimeSeconds: number;
    /** Whether the database answered a test query. */
    database: "ok" | "unreachable";
    /** How long that query took, in milliseconds. */
    databaseLatencyMs: number;
    /** Resident memory of the process, in megabytes. */
    memoryMb: number;
    /** The configuration only environment variables control (read at start-up, shown for reference). */
    bootstrap: {
        /** Port of the main API, or null if unknown. */
        apiPort: number | null;
        /** Port of the admin console. */
        adminPort: number;
        /** Public address of the console, or null when not set. */
        adminUrl: string | null;
        /** Number of addresses in the console's IP allow-list (0 = no restriction). */
        adminAllowedIps: number;
        /** Public address of the app (used in emails), or null. */
        frontEndUrl: string | null;
        /** Whether the server trusts the `X-Forwarded-*` headers of a reverse proxy. */
        trustProxy: boolean;
        /** Whether plain HTTP is allowed. */
        allowHttp: boolean;
        /** Whether the app runs as a read-only demo. */
        demoMode: boolean;
        /** Whether debug logging is on. */
        debugLogging: boolean;
        /** Whether a dedicated settings encryption key is configured. */
        encryptionKeySeparate: boolean;
    };
    /** Which optional features are on: email, single sign-on, open registration and admin approval of new accounts. */
    features: {mail: boolean; sso: boolean; registration: boolean; approvalRequired: boolean};
}

// --- Overview ------------------------------------------------------------------------------------

/**
 * The headline numbers of the dashboard.
 */
export interface IOverview {
    /** Counters of accounts, activity, vaults and content. */
    counts: {
        /** Accounts: total, waiting for approval, disabled, unverified, with two-factor, and created through single sign-on. */
        users: number; usersPending: number; usersDisabled: number; usersUnverified: number; usersWithTwoFactor: number; usersSso: number;
        /** Accounts active in the last few minutes, day, week and month, and sign-ups this week. */
        activeNow: number; activeDay: number; activeWeek: number; activeMonth: number; signupsWeek: number;
        /** Vaults: total, suspended and shared by more than one member. */
        vaults: number; vaultsSuspended: number; vaultsShared: number;
        /** Books, copies, bytes of stored files, deletions waiting and background jobs whose last run failed. */
        books: number; stocks: number; fileBytes: number; pendingDeletions: number; failedJobs: number;
        /** Failed sign-in attempts to this console in the last 24 hours, and from how many addresses. */
            adminFailed24h: number; adminFailedIps24h: number;
    };
    /** New accounts per day. */
    signups: {day: string; count: number}[];
    /** Successful sign-ins per day. */
    logins: {day: string; count: number}[];
}

// --- Accounts ------------------------------------------------------------------------------------

export type UserStatus = "active" | "pending" | "disabled" | "pending_deletion" | "unverified";

/**
 * An account as listed on the Accounts page.
 */
export interface IAccount {
    /** Account id. */
    id: number;
    /** Public short code (the username). */
    code: string;
    /** Display name. */
    name: string;
    /** Email address. */
    email: string;
    /** Whether the account is blocked from signing in. */
    disabled: boolean;
    /** 'pending_approval' | 'pending_deletion' | 'admin' | null */
    disabledReason: string | null;
    /** Whether the email address was confirmed. */
    emailVerified: boolean;
    /** Whether two-factor is on. */
    totpEnabled: boolean;
    /** Whether the account was created through single sign-on. */
    sso: boolean;
    /** When the account was created (ISO timestamp). */
    createdDate: string | null;
    /** Last successful sign-in (ISO timestamp). */
    lastLoginDate: string | null;
    /** Last time the user did anything in the app (ISO timestamp). */
    lastActivityDate: string | null;
    /** Number of vaults the user belongs to. */
    vaultCount: number;
    /** When a scheduled deletion will run (ISO timestamp), or null. */
    deletionScheduledFor: string | null;
    /** Private labels admins put on the account. */
    tags: string[];
    /** Number of admin notes on the account. */
    noteCount: number;
}

/**
 * A vault an account belongs to.
 */
export interface IAccountMembership {
    /** Vault id. */
    vaultId: number;
    /** Vault name. */
    vaultName: string;
    /** Name of the member's role in that vault. */
    role: string;
    /** 0 pending, 1 accepted, 2 rejected */
    status: number;
    /** Whether the vault is suspended. */
    suspended: boolean;
}

/**
 * One entry of the activity log of an account.
 */
export interface IActivityEntry {
    /** Entry id. */
    id: number;
    /** Account that acted, or null. */
    actorId: number | null;
    /** Short code of that account. */
    actorCode: string | null;
    /** Action code, e.g. `login`. */
    action: string;
    /** Extra context stored with the action. */
    metadata: Record<string, unknown>;
    /** When it happened (ISO timestamp). */
    createdDate: string;
}

/**
 * One account with everything its detail page shows.
 */
export interface IAccountDetail {
    /** The account. */
    user: IAccount;
    /** Its vaults. */
    memberships: IAccountMembership[];
    /** Number of open sessions. */
    sessionCount: number;
    /** Its latest activity. */
    recentActivity: IActivityEntry[];
    /** Notes admins wrote about it. */
    notes: IAccountNote[];
}

/**
 * A vault as listed on the Vaults page.
 */
export interface IAdminVault {
    /** Vault id. */
    id: number;
    /** Vault name. */
    name: string;
    /** Description. */
    description: string | null;
    /** When the vault was created (ISO timestamp). */
    createdDate: string | null;
    /** Whether the loans feature is on. */
    loansEnabled: boolean;
    /** When the vault was suspended (ISO timestamp), or null when active. */
    suspendedAt: string | null;
    /** 'pending_deletion' | 'admin' | null */
    suspendedReason: string | null;
    /** Assigned plan id, or null for the default plan. */
    planId: number | null;
    /** Name of the assigned plan. */
    planName: string | null;
    /** Number of active members. */
    memberCount: number;
    /** Short codes of the vault's admins. */
    admins: string[];
    /** Number of books. */
    bookCount: number;
    /** Number of copies. */
    stockCount: number;
    /** Bytes stored by the vault. */
    storageBytes: number;
    /** When a scheduled deletion will run (ISO timestamp), or null. */
    deletionScheduledFor: string | null;
}

/**
 * A member of a vault, as admins see it.
 */
export interface IVaultMember {
    /** Account id. */
    userId: number;
    /** Public short code. */
    code: string;
    /** Display name. */
    name: string;
    /** Role name. */
    role: string;
    /** Membership state: 0 pending, 1 accepted, 2 rejected. */
    status: number;
}

/**
 * A quota tier for vaults. A null limit means unlimited.
 */
export interface IPlan {
    /** Plan id. */
    id: number;
    /** Unique code. */
    code: string;
    /** Display name. */
    name: string;
    /** Maximum number of books. */
    maxBooks: number | null;
    /** Maximum number of members. */
    maxMembers: number | null;
    /** Maximum storage in megabytes. */
    maxStorageMb: number | null;
    /** Whether the plan applies to vaults that have none. */
    isDefault: boolean;
    /** Number of vaults on the plan. */
    vaultCount: number;
}

/**
 * What is sent to create or change a plan.
 */
export interface IPlanInput {
    /** Code of the new plan (not changeable later). */
    code?: string;
    /** Display name. */
    name: string;
    /** Maximum number of books, or null. */
    maxBooks: number | null;
    /** Maximum number of members, or null. */
    maxMembers: number | null;
    /** Maximum storage in megabytes, or null. */
    maxStorageMb: number | null;
}

/**
 * One vault with everything its detail page shows.
 */
export interface IVaultDetail {
    /** The vault. */
    vault: IAdminVault;
    /** Its members. */
    members: IVaultMember[];
    /** What it uses now. */
    usage: {books: number; members: number; storageBytes: number};
    /** Its plan, or null when the default applies. */
    plan: IPlan | null;
}

/**
 * A deletion waiting out its grace period, or finished.
 */
export interface IScheduledDeletion {
    /** Entry id. */
    id: number;
    /** Whether an account or a vault is being deleted. */
    entityType: "user" | "vault";
    /** Id of the account or vault. */
    entityId: number;
    /** Name kept for display. */
    entityLabel: string;
    /** Email of the admin who asked. */
    requestedBy: string | null;
    /** When it was requested (ISO timestamp). */
    requestedAt: string;
    /** Earliest time it may run (ISO timestamp). */
    executeAfter: string;
    /** When it was cancelled (ISO timestamp), or null. */
    cancelledAt: string | null;
    /** When it was carried out (ISO timestamp), or null. */
    executedAt: string | null;
    /** Last error met while running it. */
    lastError: string | null;
}

/**
 * The answer to asking for a deletion.
 */
export interface IDeletionRequestResult {
    /** Id of the schedule entry. */
    deletionId: number;
    /** True when it was carried out right away; false when it waits for its grace period. */
    executed: boolean;
    /** When it runs (ISO timestamp). */
    executeAfter: string;
}

// --- Security ------------------------------------------------------------------------------------

export type SecurityEventType = "rate_limited" | "login_failed" | "login_locked" | "admin_login_failed" | "blocked_ip_hit";

/**
 * The security page's headline figures.
 */
export interface ISecuritySummary {
    /** Events of the last 24 hours per type, with the number of addresses involved. */
    events24h: {type: SecurityEventType; total: number; ips: number}[];
    /** Accounts locked out right now. */
    lockedAccounts: number;
    /** Addresses on the blocklist. */
    blockedIps: number;
    /** Requests of the last hour: all, 4xx, 5xx and rate limited. */
    lastHour: {total: number; clientErrors: number; serverErrors: number; rateLimited: number};
}

/**
 * One minute of the traffic chart.
 */
export interface ITrafficPoint {
    /** Start of the minute (ISO timestamp). */
    minute: string;
    /** All requests. */
    total: number;
    /** 4xx answers. */
    clientErrors: number;
    /** 5xx answers. */
    serverErrors: number;
    /** 429 answers. */
    rateLimited: number;
}

/**
 * Request statistics of the last hour.
 */
export interface ITraffic {
    /** One point per minute. */
    series: ITrafficPoint[];
    /** The busiest addresses with their number of requests. */
    topIps: {ipAddress: string; requests: number}[];
}

/**
 * Security events of one type and address within one time bucket.
 */
export interface ISecurityEvent {
    /** Kind of event. */
    type: SecurityEventType;
    /** Client address. */
    ipAddress: string;
    /** Start of the time bucket (ISO timestamp). */
    bucket: string;
    /** Number of events in the bucket. */
    count: number;
    /** User agent of the latest event. */
    userAgent: string | null;
    /** Request path of the latest event. */
    lastPath: string | null;
    /** Extra context. */
    detail: string | null;
}

/**
 * An address with the most security events.
 */
export interface ITopIp {
    /** Client address. */
    ipAddress: string;
    /** Number of events. */
    total: number;
    /** Kinds of events it caused. */
    types: string[];
}

/**
 * An account that is locked after too many failed attempts.
 */
export interface ILockout {
    /** Account id. */
    userId: number;
    /** Public short code. */
    code: string;
    /** Email address. */
    email: string;
    /** Consecutive failed password attempts. */
    failedLoginCount: number;
    /** When the password lockout ends (ISO timestamp). */
    lockoutUntil: string | null;
    /** When the two-factor lockout ends (ISO timestamp). */
    totpLockoutUntil: string | null;
}

/**
 * An address on the blocklist.
 */
export interface IBlockedIp {
    /** The blocked address. */
    ipAddress: string;
    /** Why it was blocked. */
    reason: string | null;
    /** Email of the admin who blocked it, or null for an automatic block. */
    blockedBy: string | null;
    /** Blocked by the portal itself after too many failed logins. */
    automatic: boolean;
    /** When it was blocked (ISO timestamp). */
    createdDate: string;
    /** When the block ends (ISO timestamp), or null for no end. */
    expiresAt: string | null;
}

/**
 * An open session of an app user, as listed on the Security page.
 */
export interface IUserSession {
    /** Session id. */
    id: number;
    /** Account id. */
    userId: number;
    /** Public short code of the account. */
    userCode: string;
    /** Browser and operating system. */
    userAgent: string | null;
    /** IP address the session was opened from. */
    ipAddress: string | null;
    /** When the session was opened (ISO timestamp). */
    createdDate: string;
    /** When the session was last used (ISO timestamp). */
    lastSeenDate: string;
}

// --- Logs ----------------------------------------------------------------------------------------

export interface IAuditEntry {
    /** Entry id. */
    id: number;
    /** Id of the admin who acted, or null. */
    adminId: number | null;
    /** Email of that admin (for a failed login, what was typed). */
    adminEmail: string | null;
    /** Dotted action code, e.g. `auth.login` or `user.disable`. */
    action: string;
    /** Kind of record the action touched, e.g. `user` or `vault`. */
    entityType: string | null;
    /** Id of that record. */
    entityId: number | null;
    /** Readable name of that record. */
    entityLabel: string | null;
    /** Extra details of the action. */
    metadata: Record<string, unknown>;
    /** IP address the request came from. */
    ipAddress: string | null;
    /** When it happened (ISO timestamp). */
    createdDate: string;
}

/**
 * One entry of the sent-mail log.
 */
export interface IMailEntry {
    /** Entry id. */
    id: number;
    /** Recipient address. */
    toAddress: string;
    /** Subject line. */
    subject: string;
    /** Whether the mail server accepted the message. */
    status: "sent" | "failed";
    /** Error text when it failed. */
    error: string | null;
    /** When it was attempted (ISO timestamp). */
    createdDate: string;
}

/**
 * The tail of the server log file.
 */
export interface IServerLog {
    /** The newest lines, oldest first. */
    lines: string[];
    /** How many lines were examined to find them. */
    scannedLines: number;
}

// --- System ------------------------------------------------------------------------------------------

export interface IVersionStatus {
    /** Version this server runs (`dev` for a development build). */
    installed: string;
    /** A build that isn't a release (no version number). */
    isDevBuild: boolean;
    /** Whether the update check is switched on. */
    checkEnabled: boolean;
    /** Latest release, or null when unknown. */
    latest: string | null;
    /** Null when it can't be told (check off, failed, or a development build). */
    updateAvailable: boolean | null;
    /** Link to the release notes. */
    releaseUrl: string | null;
    /** When the release was published (ISO timestamp). */
    publishedAt: string | null;
    /** When the last look-up happened (ISO timestamp). */
    checkedAt: string | null;
    /** Error text when the last look-up failed. */
    error: string | null;
}

/**
 * What the System page shows about the database.
 */
export interface IDatabaseInfo {
    /** Overall state of the database. */
    status: "ok" | "warning" | "down";
    /** Why the status is not `ok`. */
    problems: string[];
    /** How this server was told to connect (from its environment). */
    connection: {mode: "tcp" | "socket"; host: string | null; port: number | null; name: string | null; user: string | null};
    /** What the database itself reports. */
    server: {address: string | null; port: number | null; version: string | null; startedAt: string | null; uptimeSeconds: number | null} | null;
    /** Round-trip time of a trivial query, in milliseconds. */
    latencyMs: number | null;
    /** Size of the database in bytes. */
    sizeBytes: number | null;
    /** Connections in use against the server's limit, and the state of this app's pool. */
    connections: {current: number; max: number; poolTotal: number; poolIdle: number; poolWaiting: number} | null;
    /** The biggest tables with their size and row count. */
    largestTables: {name: string; bytes: number; rows: number}[];
}

/**
 * A database migration that was applied.
 */
export interface IMigration {
    /** File name of the migration script. */
    filename: string;
    /** When it was applied (ISO timestamp). */
    appliedAt: string;
}

/**
 * Everything the System page shows.
 */
export interface ISystemDetails {
    /** This installation's permanent random id. */
    instanceUuid: string;
    /** Version and update status. */
    version: IVersionStatus;
    /** Database status. */
    database: IDatabaseInfo;
    /** The applied migrations (newest first) and their total number. */
    migrations: {items: IMigration[]; total: number};
    /** Details of the runtime: Node version, platform, host, uptime, memory, environment and whether it runs in Docker. */
    runtime: {node: string; platform: string; arch: string; hostname: string; uptimeSeconds: number; memoryMb: number; environment: string; inDocker: boolean};
}

// --- Notifications ----------------------------------------------------------------------------------

/** An admin with their notification preference. */
export interface INotificationRecipient {
    /** Admin id. */
    id: number;
    /** Login email. */
    email: string;
    /** Display name. */
    name: string;
    /** Permission level. */
    role: AdminRole;
    /** Whether the account is blocked. */
    disabled: boolean;
    /** Whether the admin receives the notification emails. */
    notifyEmail: boolean;
}

/**
 * The Notifications page: who receives which emails.
 */
export interface INotificationsOverview {
    /** Whether outgoing email is configured at all. */
    mailEnabled: boolean;
    /** The signed-in admin's id. */
    me: number;
    /** The admins and whether each is subscribed. */
    recipients: INotificationRecipient[];
}

/**
 * A record of a notification email.
 */
export interface INotificationEntry {
    /** Entry id. */
    id: number;
    /** Kind of notification. */
    type: string;
    /** Subject line. */
    subject: string;
    /** How many admins it went to. */
    recipients: number;
    /** Whether it was sent, failed or skipped (nothing to send). */
    status: "sent" | "failed" | "skipped";
    /** Error or explanation. */
    detail: string | null;
    /** When it was attempted (ISO timestamp). */
    createdDate: string;
}

/**
 * Whether the first-run guide was completed or skipped.
 */
export interface IOnboardingStatus {
    /** True once it was completed or skipped. */
    completed: boolean;
    /** When that happened (ISO timestamp). */
    completedAt: string | null;
}

// --- Announcements and maintenance ---------------------------------------------------------------------

export type AnnouncementLevel = "info" | "warning" | "critical";

/**
 * A banner shown to the users of the app.
 */
export interface IAnnouncement {
    /** Announcement id. */
    id: number;
    /** Text of the banner. */
    message: string;
    /** Severity, which decides its colour. */
    level: AnnouncementLevel;
    /** When it starts to show (ISO timestamp). */
    startsAt: string;
    /** When it stops (ISO timestamp), or null for no end. */
    endsAt: string | null;
    /** Switch to hide it without deleting it. */
    enabled: boolean;
    /** Email of the admin who created it. */
    createdBy: string | null;
    /** When it was created (ISO timestamp). */
    createdDate: string;
    /** Where it stands right now. */
    state: "active" | "scheduled" | "expired" | "off";
}

/**
 * Maintenance mode: the app becomes read-only for everybody.
 */
export interface IMaintenance {
    /** Whether it is on. */
    enabled: boolean;
    /** Message shown to the users. */
    message: string;
    /** When it was switched on (ISO timestamp). */
    since: string | null;
}

/** What the app shows its users (`GET /api/rest/app/notice`, public). */
export interface IPublicNotice {
    /** The banners to show right now. */
    announcements: {id: number; message: string; level: AnnouncementLevel}[];
    /** The maintenance notice, or null when the app is not in maintenance. */
    maintenance: {message: string} | null;
}

// --- Broadcast email -------------------------------------------------------------------------------------

export type BroadcastAudience = "all" | "vault_admins" | "active_30" | "no_two_factor";

/**
 * A group of recipients a broadcast can be sent to.
 */
export interface IBroadcastAudience {
    /** Audience code. */
    value: BroadcastAudience;
    /** Short name. */
    label: string;
    /** Who belongs to it. */
    description: string;
    /** How many people it has now. */
    count: number;
}

/**
 * What a broadcast looks like before it is sent.
 */
export interface IBroadcastPreview {
    /** How many people it would reach. */
    count: number;
    /** A few recipients, masked. */
    sample: string[];
    /** The email as it will read, with the admin's own name for `{name}`. */
    email: {subject: string; text: string};
    /** Whether outgoing email is configured. */
    mailEnabled: boolean;
}

/**
 * A broadcast email, sent or sending.
 */
export interface IBroadcast {
    /** Broadcast id. */
    id: number;
    /** Subject line. */
    subject: string;
    /** Message text with `{name}` placeholders. */
    body: string;
    /** Audience it was addressed to. */
    audience: string;
    /** How many people it was addressed to. */
    recipients: number;
    /** How many emails were accepted so far. */
    sent: number;
    /** How many emails were refused. */
    failed: number;
    /** Progress of the sending. */
    status: "sending" | "done" | "cancelled" | "interrupted";
    /** Email of the admin who sent it. */
    createdBy: string | null;
    /** When it was started (ISO timestamp). */
    createdDate: string;
    /** When it ended (ISO timestamp), or null while sending. */
    finishedAt: string | null;
}

// --- Inactive accounts -------------------------------------------------------------------------------------

export type InactivityStatus = "due" | "warned" | "to_warn" | "upcoming";

/**
 * An account on the way to deletion for inactivity.
 */
export interface IInactiveAccount {
    /** Account id. */
    id: number;
    /** Public short code. */
    code: string;
    /** Display name. */
    name: string;
    /** Email address the warning goes to. */
    email: string;
    /** Last time the user was active (ISO timestamp). */
    lastActivity: string;
    /** When the warning was sent (ISO timestamp), or null. */
    warnedAt: string | null;
    /** Where the account stands in the process. */
    status: InactivityStatus;
    /** When the warning will be sent (ISO timestamp), or null. */
    warnOn: string | null;
    /** When the account will be deleted (ISO timestamp). */
    deleteOn: string;
}

/**
 * The Inactive accounts page: the policy and the accounts it affects.
 */
export interface IInactivityPreview {
    /** Whether deletion for inactivity is switched on. */
    enabled: boolean;
    /** Number of days configured, or null when off. */
    configuredDays: number | null;
    /** The period used: the configured one, or the simulated one. */
    inactivityDays: number | null;
    /** Days of notice given before deletion; 0 deletes without warning. */
    noticeDays: number;
    /** Whether email is configured (needed to send the warnings). */
    mailEnabled: boolean;
    /** True when the list shows a simulated period instead of the configured one. */
    simulated: boolean;
    /** How far ahead, in days, the list looks. */
    horizonDays: number;
    /** The accounts affected. */
    items: IInactiveAccount[];
    /** How many accounts are in each stage. */
    counts: {due: number; warned: number; toWarn: number; upcoming: number};
}

// --- Bulk actions -----------------------------------------------------------------------------------------

export type BulkAccountAction = "approve" | "disable" | "enable" | "force-logout" | "delete";

/**
 * The outcome of an action applied to several accounts.
 */
export interface IBulkResult {
    /** The result for each account. */
    results: {id: number; code: string | null; ok: boolean; message: string}[];
    /** How many succeeded. */
    ok: number;
    /** How many failed. */
    failed: number;
}

// --- Terms acceptance ---------------------------------------------------------------------------------------

export type TermsDocument = "tos" | "security";
/**
 * Whether a user accepted a document: `accepted`, `pending` (asked but not answered) or `never`
 * (never asked).
 */
export type TermsStatus = "accepted" | "pending" | "never";

/**
 * How many users are in each acceptance state of a document.
 */
export interface ITermsCounts {
    /** Users who accepted. */
    accepted: number;
    /** Users asked who have not answered yet. */
    pending: number;
    /** Users never asked. */
    never: number;
    /** All users. */
    total: number;
}

/**
 * A user with their acceptance state of one document.
 */
export interface ITermsRow {
    /** Account id. */
    id: number;
    /** Public short code. */
    code: string;
    /** Display name. */
    name: string;
    /** Email address. */
    email: string;
    /** Whether the account is blocked. */
    disabled: boolean;
    /** When the user was asked (ISO timestamp). */
    askedDate: string | null;
    /** When the user accepted (ISO timestamp). */
    acceptedDate: string | null;
    /** Acceptance state. */
    status: TermsStatus;
}

// ---- Login map ----

export interface IMapPoint {
    /** Latitude in degrees. */
    lat: number;
    /** Longitude in degrees. */
    lon: number;
    /** City name (may be empty). */
    city: string;
    /** Region or state (may be empty). */
    region: string;
    /** ISO 3166-1 alpha-2. */
    country: string;
    /** Successful sign-ins from this location. */
    logins: number;
    /** Distinct accounts that signed in from here. */
    accounts: number;
    /** Failed sign-in attempts from this location. */
    failed: number;
    /** Number of distinct addresses merged into this marker. */
    addresses: number;
    /** Latest successful sign-in (ISO timestamp). */
    lastLogin: string | null;
}

/**
 * The data of the login map.
 */
export interface ILoginMap {
    /** False when the offline location database couldn't be loaded. */
    available: boolean;
    /** Window in days. */
    days: number;
    /** The markers. */
    points: IMapPoint[];
    /** Totals per country. */
    countries: {country: string; logins: number; failed: number}[];
    /** Totals: sign-ins, failures, how many could be located or not, and whether the address list was cut at its limit. */
    totals: {logins: number; failed: number; located: number; unlocated: number; truncated: boolean};
}

// ---- Compliance ----

export type ControlOutcome = "compliant" | "partial" | "gap" | "planned" | "not_assessed" | "not_applicable";
/**
 * Implementation state of a control: implemented, partly implemented, planned or not applicable.
 */
export type ControlStatus = "implemented" | "partial" | "planned" | "not_applicable";
/**
 * Kinds of compliance register: policies, suppliers, risks and assets.
 */
export type RegisterKind = "policy" | "supplier" | "risk" | "asset";
/**
 * Severity scale of a security incident.
 */
export type IncidentSeverity = "low" | "medium" | "high" | "critical";
/**
 * Lifecycle of a security incident.
 */
export type IncidentStatus = "open" | "contained" | "resolved" | "closed";

/**
 * What an admin recorded about one control.
 */
export interface IControlRecord {
    /** Id of the control, e.g. `A.5.15`. */
    controlId: string;
    /** Declared state, or null when nothing was recorded. */
    status: ControlStatus | null;
    /** Person or role responsible. */
    owner: string | null;
    /** Why the control is in this state (required for "not applicable"). */
    justification: string | null;
    /** Link to the evidence. */
    evidenceUrl: string | null;
    /** When it was last reviewed (ISO timestamp). */
    reviewedAt: string | null;
    /** Email of the admin who reviewed it. */
    reviewedBy: string | null;
    /** Date the next review is due (`YYYY-MM-DD`). */
    nextReviewAt: string | null;
}

/**
 * A control of the catalog with what was measured and what was declared.
 */
export interface IControl {
    /** Control id, e.g. `A.5.15`. */
    id: string;
    /** Short name. */
    title: string;
    /** Group of ISO 27001 Annex A. */
    area: "Organisational" | "People" | "Physical" | "Technological";
    /** What the control asks for. */
    summary: string;
    /** Practical advice on how to meet it. */
    howTo: string;
    /** Matching clauses of ISO 27001, GDPR and SOC 2. */
    refs: {iso: string; gdpr?: string; soc2?: string};
    /** What the portal measured, or null when it cannot be measured. */
    measured: {state: "pass" | "warn" | "fail"; detail: string} | null;
    /** What an admin recorded, or null. */
    record: IControlRecord | null;
    /** Resulting state. */
    outcome: ControlOutcome;
    /** Whether the next review date has passed. */
    reviewOverdue: boolean;
}

/**
 * The compliance page.
 */
export interface IComplianceOverview {
    /** When it was computed (ISO timestamp). */
    generatedAt: string;
    /** Score from 0 to 100 over the controls that apply. */
    score: number;
    /** How many controls are in each outcome. */
    counts: Record<ControlOutcome, number>;
    /** All controls. */
    controls: IControl[];
    /** Things that need attention, each with the section to open. */
    attention: {kind: string; text: string; link: string}[];
}

/**
 * What is sent when an admin saves a control.
 */
export interface IControlInput {
    /** Declared state, or null to clear it. */
    status: ControlStatus | null;
    /** Person or role responsible. */
    owner: string | null;
    /** Justification (required for "not applicable"). */
    justification: string | null;
    /** Evidence link. */
    evidenceUrl: string | null;
    /** Date the next review is due (`YYYY-MM-DD`). */
    nextReviewAt: string | null;
    /** Stamp the control as reviewed now. */
    reviewed: boolean;
}

/**
 * An entry of the compliance register.
 */
export interface IRegisterEntry {
    /** Entry id. */
    id: number;
    /** Which register it belongs to. */
    kind: RegisterKind;
    /** Name of the policy, supplier, risk or asset. */
    title: string;
    /** Person or role responsible. */
    owner: string | null;
    /** Lifecycle state. */
    status: "draft" | "active" | "retired";
    /** Risk rating. */
    rating: "low" | "medium" | "high" | null;
    /** Version label (policies). */
    version: string | null;
    /** Free-text details. */
    details: string | null;
    /** Link to the document or contract. */
    referenceUrl: string | null;
    /** Date it was approved (`YYYY-MM-DD`). */
    approvedAt: string | null;
    /** Date the next review is due (`YYYY-MM-DD`). */
    nextReviewAt: string | null;
    /** When it was last changed (ISO timestamp). */
    updatedDate: string;
}

/**
 * What is sent to create or change a register entry.
 */
export type IRegisterInput = Omit<IRegisterEntry, "id" | "updatedDate">;

/**
 * A recorded security incident.
 */
export interface IIncident {
    /** Incident id. */
    id: number;
    /** Short title. */
    title: string;
    /** How serious it is. */
    severity: IncidentSeverity;
    /** Where it stands. */
    status: IncidentStatus;
    /** When it was detected (ISO timestamp). */
    detectedAt: string;
    /** When it was resolved (ISO timestamp), or null while open. */
    resolvedAt: string | null;
    /** What happened. */
    description: string | null;
    /** What was done. */
    actions: string | null;
    /** What was learned. */
    lessons: string | null;
    /** Whether personal data was involved. */
    personalData: boolean;
    /** When the supervisory authority was notified (ISO timestamp). */
    authorityNotifiedAt: string | null;
    /** When the affected users were notified (ISO timestamp). */
    usersNotifiedAt: string | null;
    /** Email of the admin who recorded it. */
    createdBy: string | null;
}

/**
 * What is sent to create or change an incident.
 */
export type IIncidentInput = Omit<IIncident, "id" | "createdBy">;

/**
 * An admin with the date their access was last reviewed.
 */
export interface IAccessReview {
    /** Admin id. */
    id: number;
    /** Login email. */
    email: string;
    /** Display name. */
    name: string;
    /** Role name. */
    role: string;
    /** Whether the account is blocked. */
    disabled: boolean;
    /** Last successful sign-in (ISO timestamp). */
    lastLoginDate: string | null;
    /** When their access was last confirmed (ISO timestamp). */
    accessReviewedAt: string | null;
    /** Email of the admin who confirmed it. */
    reviewedBy: string | null;
}

// ---- Overview charts ----

export interface IChartsData {
    /** Size of the window in days. */
    days: number;
    /** Accounts per status. */
    accountStatus: {active: number; pending: number; disabled: number; unverified: number};
    /** Vaults per plan. */
    plans: {name: string; vaults: number}[];
    /** The vaults using the most storage. */
    topByStorage: {id: number; name: string; books: number; bytes: number}[];
    /** The vaults with the most books. */
    topByBooks: {id: number; name: string; books: number; bytes: number}[];
    /** Vaults created per day, plus the running total. */
    growth: {day: string; added: number; total: number}[];
    /** Accounts created per day. */
    signups: {day: string; count: number}[];
    /** Successful sign-ins per day. */
    logins: {day: string; count: number}[];
    /** Failed sign-ins per day, split between users and admins. */
    failedLogins: {day: string; users: number; admins: number}[];
    /** Emails sent and failed per day. */
    emails: {day: string; sent: number; failed: number}[];
    /** Sign-ins to this console per day. */
    adminSignIns: {day: string; ok: number; failed: number}[];
    /** Security events by type. */
    securityByType: {type: string; total: number}[];
    /** The vaults closest to a plan limit, and which limit it is. */
    quota: {id: number; name: string; plan: string; percent: number; limiting: "books" | "storage" | "members"}[];
}

// ---- Support notes ----

export interface IAccountNote {
    /** Note id. */
    id: number;
    /** Text of the note. */
    body: string;
    /** Email of the admin who wrote it. */
    createdBy: string | null;
    /** When it was written (ISO timestamp). */
    createdDate: string;
}

// ---- Admin sessions ----

export interface IAdminSession {
    /** Session id. */
    id: number;
    /** Id of the admin the session belongs to. */
    adminId: number;
    /** Email of that admin. */
    adminEmail: string;
    /** Name of that admin. */
    adminName: string;
    /** Browser and operating system. */
    userAgent: string | null;
    /** IP address of the session. */
    ipAddress: string | null;
    /** Country the address geolocates to. */
    country: string | null;
    /** City the address geolocates to. */
    city: string | null;
    /** When the session was opened (ISO timestamp). */
    createdDate: string;
    /** When it was last used (ISO timestamp). */
    lastSeenDate: string;
    /** Whether this is the session of the request (it cannot be revoked there). */
    current: boolean;
}

// ---- Data requests (GDPR) ----

export type DataRequestKind = "access" | "erasure";
/**
 * Progress of a data request: `open`, `processing`, `completed` or `rejected`.
 */
export type DataRequestStatus = "open" | "processing" | "completed" | "rejected";

/**
 * A data subject request with its deadline.
 */
export interface IDataRequest {
    /** Request id. */
    id: number;
    /** Whether it asks for access or erasure. */
    kind: DataRequestKind;
    /** Account it concerns, or null. */
    userId: number | null;
    /** Public short code of that account. */
    userCode: string | null;
    /** Name of the person. */
    subjectName: string | null;
    /** Email address of the person. */
    subjectEmail: string;
    /** When it was received (ISO timestamp). */
    receivedAt: string;
    /** Deadline to answer (ISO timestamp). */
    dueAt: string;
    /** When the deadline was extended (ISO timestamp). */
    extendedAt: string | null;
    /** Why it was extended. */
    extensionReason: string | null;
    /** Progress of the request. */
    status: DataRequestStatus;
    /** When it was closed (ISO timestamp). */
    completedAt: string | null;
    /** Outcome text recorded at closing. */
    resolution: string | null;
    /** Internal notes. */
    notes: string | null;
    /** When a linked deletion will run (ISO timestamp). */
    deletionScheduledFor: string | null;
    /** Days to the deadline (negative once overdue); null for a closed request. */
    daysLeft: number | null;
    /** Whether the deadline has passed while the request is still open. */
    overdue: boolean;
}

// ---- Webhooks ----

export type WebhookKind = "slack" | "discord" | "telegram" | "generic";

/**
 * An event a webhook can subscribe to.
 */
export interface IWebhookEvent {
    /** Event id, e.g. `account.created`. */
    id: string;
    /** Text shown in the console. */
    label: string;
}

/**
 * A webhook as the console shows it; the target is never included.
 */
export interface IWebhook {
    /** Webhook id. */
    id: number;
    /** Name chosen by the admin. */
    name: string;
    /** Kind of endpoint. */
    kind: WebhookKind;
    /** A hint of where it goes, never the secret itself. */
    targetHint: string;
    /** Events it is subscribed to. */
    events: string[];
    /** Whether messages are sent to it. */
    enabled: boolean;
    /** Outcome of the latest delivery. */
    lastStatus: "sent" | "failed" | null;
    /** Error of the latest failed delivery. */
    lastError: string | null;
    /** When the latest delivery was attempted (ISO timestamp). */
    lastAt: string | null;
}

/**
 * One delivery attempt of a webhook.
 */
export interface IWebhookDelivery {
    /** Attempt id. */
    id: number;
    /** Event that was sent. */
    event: string;
    /** Whether the endpoint accepted it. */
    status: "sent" | "failed";
    /** HTTP status the endpoint answered with. */
    httpStatus: number | null;
    /** Error text when it failed. */
    error: string | null;
    /** When it was attempted (ISO timestamp). */
    createdDate: string;
}

/**
 * What is sent to create or change a webhook.
 */
export interface IWebhookInput {
    /** Name chosen by the admin. */
    name: string;
    /** Kind of endpoint. */
    kind: WebhookKind;
    /** Events to subscribe to. */
    events: string[];
    /** Webhook URL (Slack, Discord, generic). */
    url?: string;
    /** Bot token (Telegram). */
    token?: string;
    /** Chat id or `@channel` (Telegram). */
    chatId?: string;
    /** Signing secret (generic webhooks). */
    secret?: string;
}

// ---- Background jobs ----

export interface IJobRun {
    /** Run id. */
    id: number;
    /** Job that ran. */
    jobId: string;
    /** Whether the timer or an admin started it. */
    trigger: "schedule" | "manual";
    /** Outcome. */
    status: "ok" | "failed";
    /** Result sentence or error text. */
    message: string | null;
    /** When it started (ISO timestamp). */
    startedAt: string;
    /** When it ended (ISO timestamp). */
    finishedAt: string;
    /** Duration in milliseconds. */
    durationMs: number;
    /** Email of the admin who started it by hand. */
    runBy: string | null;
}

/**
 * A background job as the console shows it.
 */
export interface IJob {
    /** Job id. */
    id: string;
    /** Display name. */
    name: string;
    /** What it does. */
    description: string;
    /** Human wording of its schedule. */
    schedule: string;
    /** Running it by hand changes or deletes data, so it needs a fresh verification. */
    dangerous: boolean;
    /** True while a run is in progress. */
    running: boolean;
    /** Its latest run, or null. */
    lastRun: IJobRun | null;
    /** Estimate of the next run (ISO timestamp). */
    nextRunAt: string | null;
    /** Failed runs among the last ten. */
    recentFailures: number;
}

// ---- Data retention ----

export interface IRetentionItem {
    /** Item id. */
    id: string;
    /** Name of the setting holding the period. */
    key: string;
    /** Short name. */
    label: string;
    /** What the records contain. */
    description: string;
    /** Whether they hold personal data. */
    personal: boolean;
    /** Shortest period allowed besides 0 (forever). */
    minDays: number;
    /** Days a record is kept; 0 = forever. */
    days: number;
    /** Period used when nothing is configured. */
    defaultDays: number;
    /** Rows stored. */
    rows: number;
    /** Timestamp of the oldest row (ISO timestamp). */
    oldest: string | null;
    /** Rows already older than the period (the next purge removes them). */
    overdue: number;
}

// ---- Support operations ----

export type ClearScope = "books" | "history" | "customers" | "groups" | "authors" | "categories" | "locations" | "card";
/**
 * What happens to the previous admins of a vault when another member takes over.
 */
export type PreviousAdmins = "keep" | "demote" | "remove";

/**
 * How many items of each kind a vault holds.
 */
export interface IClearCounts {
    /** Books. */
    books: number;
    /** Copies. */
    copies: number;
    /** Attached ebook files. */
    files: number;
    /** Loan history entries. */
    history: number;
    /** Customers. */
    customers: number;
    /** Customer groups. */
    groups: number;
    /** Authors. */
    authors: number;
    /** Categories. */
    categories: number;
    /** Locations. */
    locations: number;
    /** Card settings (0 or 1). */
    card: number;
}

/**
 * What a merge of two accounts moved.
 */
export interface IMergeResult {
    /** Vaults handed over unchanged. */
    vaultsMoved: number;
    /** Vaults where the memberships were combined. */
    vaultsCombined: number;
    /** Rows whose user reference was changed. */
    rowsReassigned: number;
}

// ---- Sign-ins to this console ----

export interface IAdminSignInSource {
    /** Client address. */
    ip: string;
    /** ISO 3166-1 country code from the offline location database; null for a private or unknown address. */
    country: string | null;
    /** City the address geolocates to. */
    city: string;
    /** Failed attempts. */
    failed: number;
    /** Successful sign-ins. */
    ok: number;
    /** Attempts the login rate limiter refused before they were checked. */
    limited: number;
    /** Different emails tried from this address. */
    emails: number;
    /** Where the failures happened: "password", "second factor", ... */
    stages: string[];
    /** First attempt in the window (ISO timestamp). */
    firstSeen: string;
    /** Latest attempt in the window (ISO timestamp). */
    lastSeen: string;
    /** Whether the address is on the blocklist. */
    blocked: boolean;
    /** Three or more failures, any refused by the limiter, or three different emails tried. */
    suspicious: boolean;
}

/**
 * The sign-in report of this console.
 */
export interface IAdminSignIns {
    /** Window in days. */
    days: number;
    /** Size of a timeline bucket. */
    unit: "hour" | "day";
    /** Totals: successes, failures, addresses with failures, countries and refused attempts. */
    summary: {ok: number; failed: number; failedIps: number; countries: number; limited: number};
    /** Attempts per time bucket. */
    timeline: {bucket: string; ok: number; failed: number}[];
    /** One row per client address. */
    sources: IAdminSignInSource[];
    /** Totals per country. */
    countries: {country: string; failed: number; ok: number}[];
}

/**
 * One sign-in attempt to this console.
 */
export interface IAdminSignInAttempt {
    /** Attempt id. */
    id: number;
    /** When it happened (ISO timestamp). */
    at: string;
    /** Whether it succeeded. */
    result: "ok" | "failed";
    /** What was typed in the email field. */
    email: string | null;
    /** Client address. */
    ip: string | null;
    /** Stage at which it failed. */
    stage: string | null;
    /** Country the address geolocates to. */
    country: string | null;
    /** City the address geolocates to. */
    city: string;
}
