/** Data access for `admin_audit_log`, which the database keeps append-only. */
import {Pool} from "pg";
import {logEvent} from "../../utils/EventLog";

/**
 * One row of the admin audit trail: who did what, to which record, from where and when.
 */
export interface AuditEntry {
    /** Primary key of the audit entry. */
    id: number;
    /** Id of the admin who acted, or null if the action was not tied to an admin account (e.g. a failed login). */
    adminId: number | null;
    /** Email of the admin, kept so the entry stays readable after the admin is deleted; for failed logins it is what was typed. */
    adminEmail: string | null;
    /** Dotted action code such as `auth.login` or `user.disable`. */
    action: string;
    /** Kind of record the action touched (e.g. `user`, `vault`), or null when it touched none. */
    entityType: string | null;
    /** Id of the touched record, or null. */
    entityId: number | null;
    /** Human readable name of the touched record at the time of the action. */
    entityLabel: string | null;
    /** Extra structured details of the action (for example the `stage` where a login failed). */
    metadata: Record<string, unknown>;
    /** Client IP address the request came from, when known. */
    ipAddress: string | null;
    /** When the action happened. */
    createdDate: Date;
}

/** Data access for the admin audit trail. */
export class AdminAuditRepository {
    /**
     * @param db Connection pool.
     */
    public constructor(private readonly db: Pool) {
    }

    /**
     * Appends one entry.
     * @param entry What happened and who did it.
     */
    public async append(entry: {adminId: number | null; adminEmail: string | null; action: string; entityType?: string | null; entityId?: number | null; entityLabel?: string | null; metadata?: Record<string, unknown>; ip?: string | null}): Promise<void> {
        await this.db.query(
            `INSERT INTO admin_audit_log (admin_id, admin_email, action, entity_type, entity_id, entity_label, metadata, ip_address)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [entry.adminId, entry.adminEmail, entry.action, entry.entityType ?? null, entry.entityId ?? null,
                entry.entityLabel?.slice(0, 150) ?? null, entry.metadata ?? {}, entry.ip ?? null]
        );
        // The table is the record; this copy leaves the host (SIEM). Only after the insert succeeded.
        const failed = /fail|denied/.test(entry.action);
        logEvent({
            dataset: "vaultisse.admin",
            component: "admin",
            action: entry.action,
            outcome: failed ? "failure" : "success",
            message: `Admin ${failed ? "event" : "action"} ${entry.action} by ${entry.adminEmail ?? "system"} ip=${entry.ip ?? "-"}`,
            ip: entry.ip,
            user: {id: entry.adminId, name: entry.adminEmail, type: "admin"},
            entity: {type: entry.entityType, id: entry.entityId, label: entry.entityLabel?.slice(0, 150)},
            details: entry.metadata,
        });
    }

    /**
     * @param filters Optional filters.
     * @param limit Page size.
     * @param offset Rows to skip.
     * @returns A page of entries, newest first, and the total.
     */
    public async list(filters: {action?: string; adminId?: number; entityType?: string}, limit: number, offset: number): Promise<{rows: AuditEntry[]; total: number}> {
        const params: unknown[] = [];
        const where: string[] = [];
        if (filters.action) {
            params.push(`${filters.action}%`);
            where.push(`action LIKE $${params.length}`);
        }
        if (filters.adminId !== undefined) {
            params.push(filters.adminId);
            where.push(`admin_id = $${params.length}`);
        }
        if (filters.entityType) {
            params.push(filters.entityType);
            where.push(`entity_type = $${params.length}`);
        }
        const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
        const total = await this.db.query(`SELECT COUNT(*)::int AS total FROM admin_audit_log ${clause}`, params);
        params.push(limit, offset);
        const rows = await this.db.query(
            `SELECT id, admin_id AS "adminId", admin_email AS "adminEmail", action, entity_type AS "entityType", entity_id AS "entityId",
                    entity_label AS "entityLabel", metadata, ip_address AS "ipAddress", created_date AS "createdDate"
               FROM admin_audit_log ${clause} ORDER BY id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
            params
        );
        return {rows: rows.rows, total: total.rows[0].total};
    }
}
