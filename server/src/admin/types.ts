/** Request augmentation: the admin a request is authenticated as (set by `requireAdmin`). */
import {AdminRole} from "./repositories/AdminUserRepository";

/**
 * The signed-in admin as the routes see it, attached to the request by the `requireAdmin`
 * middleware.
 */
export interface AdminContext {
    /** Admin id. */
    id: number;
    /** Login email. */
    email: string;
    /** Display name. */
    name: string;
    /** Permission level. */
    role: AdminRole;
    /** The admin must choose a new password before doing anything else. */
    mustChangePassword: boolean;
    /** Id of the session the request belongs to. */
    sessionId: number;
    /** When the session's fresh password+code verification lapses; null/past = dangerous actions need `/auth/reauth` first. */
    reauthUntil: Date | null;
    /** The password is past its lifetime (see PasswordPolicy): it must be changed before anything else. */
    passwordExpired?: boolean;
    /** When the password expires; null when passwords never expire. */
    passwordExpiresAt?: Date | null;
    /** Whole days left (0 or less once expired); null when passwords never expire. */
    passwordDaysLeft?: number | null;
    /** Inside the warning window (or expired): the console tells the admin. */
    passwordExpiryWarning?: boolean;
}

/**
 * Adds the optional `admin` property to Express's `Request`, so handlers can read the signed-in
 * admin type-safely.
 */
declare global {
    namespace Express {
        interface Request {
            admin?: AdminContext;
        }
    }
}

export {};
