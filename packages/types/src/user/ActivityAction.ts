/**
 * Auth events written to the `activity_log` table (`activity_log.action`) and
 * returned by `GET /user/activity`. The server's filter for that endpoint reads
 * `Object.values(ActivityAction)` rather than duplicating this list. The DB
 * column itself is a plain VARCHAR with no CHECK constraint.
 *
 * @example
 * if (entry.action === ActivityAction.LOGIN_FAILED) { ... }
 */
export enum ActivityAction {
    /** A successful sign-in. */
    LOGIN = "login",
    /** A sign-in attempt that was rejected. */
    LOGIN_FAILED = "login_failed",
    /** The user signed out. */
    LOGOUT = "logout",
    /** The user changed their password. */
    PASSWORD_CHANGED = "password_changed",
}
