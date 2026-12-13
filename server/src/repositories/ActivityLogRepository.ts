/**
 * Bookkeeping for `activity_log` - a generic, append-only security/audit
 * log. Only auth events are written today (see AuthService.ts and
 * UserService.ts); `entityType`/`entityId` exist so future data-change
 * logging (books, loans, ...) can reuse this same table instead of
 * growing a new one per feature.
 */
import {Pool, PoolClient} from "pg";
import {ActivityAction} from "@vaultisse/types/user/ActivityAction";
import {logEvent, logsFailedUsernames} from "../utils/EventLog";

/**
 * Human readable sentence logged for the actions that have no entity of their own (sign-in, failed
 * sign-in, sign-out, password change).
 */
const DESCRIPTION: Record<string, string> = {
    [ActivityAction.LOGIN]: "User signed in",
    [ActivityAction.LOGIN_FAILED]: "User sign-in failed",
    [ActivityAction.LOGOUT]: "User signed out",
    [ActivityAction.PASSWORD_CHANGED]: "User changed their password",
};

/**
 * Optional details of a recorded activity.
 */
export interface RecordActivityOptions {
    /** Kind of record the action touched (e.g. `book`). */
    entityType?: string | null;
    /** Id of that record. */
    entityId?: number | null;
    /** Extra non-secret context stored with the entry. */
    metadata?: Record<string, unknown>;
}

/** Data access for the `activity_log` audit trail. */
export class ActivityLogRepository {
    /**
     * @param db Pool for a standalone call, or a transaction's checked-out client.
     */
    public constructor(private readonly db: Pool | PoolClient) {
    }

    /**
     * Append one row to `activity_log`.
     * @param actorId The user the action is attributed to, or `null` when
     *                there isn't one yet (e.g. a failed login for a username
     *                that doesn't match any account - see `options.metadata` instead).
     * @param action Which event this is, e.g. `ActivityAction.LOGIN`.
     * @param options Optional entity linkage and metadata.
     */
    public async recordActivity(
        actorId: number | null,
        action: ActivityAction,
        options: RecordActivityOptions = {}
    ): Promise<void> {
        await this.db.query(
            `INSERT INTO activity_log (actor_id, action, entity_type, entity_id, metadata)
             VALUES ($1, $2, $3, $4, $5)`,
            [actorId, action, options.entityType ?? null, options.entityId ?? null, options.metadata ?? {}]
        );
        this.emit(actorId, action, options);
    }

    /**
     * Copies the entry to the server log as a structured event, so a SIEM sees sign-ins without reading the database.
     * The attempted username of a failed login is included (it is what spotting a spraying bot needs) unless
     * `LOG_FAILED_USERNAMES=false`; it is cut short, and request bodies are never logged.
     */
    private emit(actorId: number | null, action: ActivityAction, options: RecordActivityOptions): void {
        const {ip, attemptedUsername, reason, stage, ...rest} = options.metadata ?? {};
        const failed = action === ActivityAction.LOGIN_FAILED;
        const why = [stage ? `stage=${String(stage)}` : "", reason ? `reason=${String(reason)}` : ""].filter(Boolean).join(" ");
        const showName = failed && typeof attemptedUsername === "string" && logsFailedUsernames();
        logEvent({
            dataset: "vaultisse.auth",
            action,
            outcome: failed ? "failure" : "success",
            message: `${DESCRIPTION[action] ?? action}${why ? ` (${why})` : ""} user=${actorId ?? "-"} ip=${typeof ip === "string" ? ip : "-"}`,
            reason: [stage, reason].filter(Boolean).join(": ") || undefined,
            ip: typeof ip === "string" ? ip : null,
            user: {id: actorId, name: showName ? (attemptedUsername as string).slice(0, 64) : undefined, type: "user"},
            entity: {type: options.entityType, id: options.entityId},
            details: rest,
        });
    }
}
