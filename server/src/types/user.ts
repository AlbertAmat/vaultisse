/**
 * The signed-in user's own account data, returned to the client.
 */
export interface UserProfile {
    /** Numeric account id - e.g. matches `vault_users.user_id` for VaultsCard.vue to tell "my own row" apart from other members. */
    id: number;
    /** Public short code (the username). */
    code: string;
    /** Display name. */
    name: string;
    /** Email address. */
    email: string;
    /** Interface language code, e.g. `en`. */
    language: string;
    /** Region code (e.g. `ES`), used to pick the national library for ISBN lookups. */
    region: string;
    /** `data:image/png;base64,...` if the user has one uploaded, else null. */
    image: string | null;
    /** Name of the selected colour theme. */
    theme: string;
    /** Whether the navigation drawer is collapsed to its icon rail. */
    sidebarRail: boolean;
    /** Whether the user declared the account belongs to a public institution, which makes the security notice mandatory. */
    isPublicInstitution: boolean;
    /** Whether two-factor authentication is enabled. */
    totpEnabled: boolean;
    /** Whether the user accepted the security notice (needed only for public institutions). */
    securityNoticeAccepted: boolean;
    /** Whether the user accepted the current terms of service. */
    termsOfServiceAccepted: boolean;
    /** Id of the vault the user is working in. */
    activeVault: number;
}

/**
 * The profile fields the user may change.
 */
export interface ProfileUpdateFields {
    /** New display name. */
    name: string;
    /** New email address; a change has to be confirmed through a link sent to it. */
    email: string;
    /** New interface language code. */
    language: string;
    /** New region code. */
    region: string;
}

/**
 * A login session of the user, listed on the settings page so it can be revoked.
 */
export interface UserSession {
    /** Session id. */
    id: number;
    /** Browser and operating system the session was opened from. */
    userAgent: string | null;
    /** IP address the session was opened from. */
    ipAddress: string | null;
    /** When the session was opened (ISO timestamp). */
    createdDate: string;
    /** When the session was last used (ISO timestamp). */
    lastSeenDate: string;
}

/**
 * One entry of the user's activity history.
 */
export interface ActivityLogEntry {
    /** Entry id. */
    id: number;
    /** Action code, e.g. `login` or `book.delete`. */
    action: string;
    /** Extra context stored with the action (the IP address for logins, ...). */
    metadata: Record<string, unknown>;
    /** When the action happened (ISO timestamp). */
    createdDate: string;
}

/**
 * What the client needs to enrol an authenticator app.
 */
export interface TwoFactorSetup {
    /** The shared secret, in case the user types it instead of scanning the code. */
    secret: string;
    /** QR code as a `data:` image URL that encodes the setup link. */
    qrCodeDataUrl: string;
}
