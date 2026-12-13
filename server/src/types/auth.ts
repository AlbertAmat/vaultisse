/**
 * An account as read for the password login step.
 */
export interface LoginCandidate {
    /** Account id. */
    id: number;
    /** Public short code (the username). */
    code: string;
    /** Password hash to compare the typed password with. */
    password: string;
    /** Token version embedded in session tokens; raising it signs the account out everywhere. */
    tokenVersion: number;
    /** Whether the account has two-factor enabled, which adds a second login step. */
    totpEnabled: boolean;
    /** Password login is refused while FALSE. */
    emailVerified: boolean;
    /** Consecutive wrong-password count (security audit #5) - see AuthService.login. */
    failedLoginCount: number;
    /** Set once failedLoginCount crosses the threshold; login is rejected while this is in the future. */
    lockoutUntil: Date | null;
}

/**
 * An account in the second login step, after the password was accepted.
 */
export interface PendingTwoFactorUser {
    /** Account id. */
    id: number;
    /** Token version to put into the session token. */
    tokenVersion: number;
    /** Encrypted TOTP secret the code is checked against. */
    totpSecret: string;
    /** Consecutive wrong-2FA-code count for this account (security audit #5) - see AuthService.completeTwoFactorLogin. */
    totpFailedCount: number;
    /** Set once totpFailedCount crosses the threshold; the 2FA step is rejected while this is in the future. */
    totpLockoutUntil: Date | null;
    /** Absolute TOTP time-step of the last code accepted, for replay protection - see TwoFactorAuth.ts. */
    totpLastUsedStep: number | null;
}

/**
 * One unused two-factor backup code.
 */
export interface BackupCode {
    /** Primary key of the code. */
    id: number;
    /** Hash of the code; the code itself is never stored. */
    codeHash: string;
}

/**
 * The values of a new account created by registration.
 */
export interface NewUserFields {
    /** Display name. */
    name: string;
    /** Public short code (the username). */
    code: string;
    /** Email address. */
    email: string;
    /** Password hash. */
    passwordHash: string;
    /** Whether the account starts disabled (waiting for admin approval). */
    disabled: boolean;
    /** FALSE while the address still has to be confirmed (only when mail is configured). */
    emailVerified: boolean;
}

/** Minimal shape needed to mint a session token/cookie after any login path (password, 2FA, or OIDC). */
export interface ResolvedAuthUser {
    /** Account id. */
    id: number;
    /** Token version to put into the token. */
    tokenVersion: number;
}
