/** Data access for `admin_notifications`: the record of what the portal emailed its admins. */
import {Pool} from "pg";

/**
 * A record of one email the portal sent (or tried to send) to its admins.
 */
export interface AdminNotificationEntry {
    /** Primary key of the record. */
    id: number;
    /** Kind of notification (health alert, update available, data request reminder, ...). */
    type: string;
    /** Subject line of the email. */
    subject: string;
    /** How many admins the email was addressed to. */
    recipients: number;
    /** Outcome: `sent`, `failed` (the mail server refused it) or `skipped` (nothing to send, e.g. email not configured). */
    status: "sent" | "failed" | "skipped";
    /** Error message or explanation of why it failed or was skipped. */
    detail: string | null;
    /** When the notification was attempted. */
    createdDate: Date;
}

/** Data access for the admin notification history. */
export class AdminNotificationRepository {
    /**
     * @param db Connection pool.
     */
    public constructor(private readonly db: Pool) {
    }

    /**
     * @param entry What was (not) sent.
     */
    public async add(entry: {type: string; subject: string; recipients: number; status: "sent" | "failed" | "skipped"; detail?: string | null; dedupeKey?: string | null}): Promise<void> {
        await this.db.query(
            `INSERT INTO admin_notifications (type, subject, recipients, status, detail, dedupe_key) VALUES ($1, $2, $3, $4, $5, $6)`,
            [entry.type, entry.subject.slice(0, 200), entry.recipients, entry.status, entry.detail?.slice(0, 500) ?? null, entry.dedupeKey ?? null]
        );
    }

    /**
     * @param dedupeKey Alert identity.
     * @param sinceMs How far back to look.
     * @returns Whether the same alert was already raised within that time.
     */
    public async raisedRecently(dedupeKey: string, sinceMs: number): Promise<boolean> {
        const result = await this.db.query(
            "SELECT 1 FROM admin_notifications WHERE dedupe_key = $1 AND created_date > $2 LIMIT 1",
            [dedupeKey, new Date(Date.now() - sinceMs)]
        );
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * @param limit Page size.
     * @param offset Rows to skip.
     * @returns A page of the history, newest first, and the total.
     */
    public async list(limit: number, offset: number): Promise<{rows: AdminNotificationEntry[]; total: number}> {
        const total = await this.db.query("SELECT COUNT(*)::int AS total FROM admin_notifications");
        const rows = await this.db.query(
            `SELECT id, type, subject, recipients, status, detail, created_date AS "createdDate"
               FROM admin_notifications ORDER BY id DESC LIMIT $1 OFFSET $2`,
            [limit, offset]
        );
        return {rows: rows.rows, total: total.rows[0].total};
    }

    /**
     * Removes old entries.
     * @param before Entries older than this go.
     */
    public async purge(before: Date): Promise<void> {
        await this.db.query("DELETE FROM admin_notifications WHERE created_date < $1", [before]);
    }
}
