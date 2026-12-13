/**
 * Records security-relevant events (rate-limit hits, failed logins, blocked requests) for the portal's
 * security page. Events are aggregated in memory per (type, ip, minute) and flushed in batches, so a
 * flood of requests costs a handful of rows instead of a database write per request - recording must
 * never become the thing that makes an attack hurt more.
 *
 * Does nothing while the admin portal is off (nobody could read the events).
 */
import {Request} from "express";
import {Pool} from "pg";
import {Logger} from "../../utils/Logger";
import {logEvent} from "../../utils/EventLog";
import {SecurityEventType, SecurityRepository} from "../repositories/SecurityRepository";

/**
 * A security event waiting in memory to be written, counted per minute.
 */
interface Pending {
    /** Kind of event. */
    type: SecurityEventType;
    /** Client address. */
    ip: string;
    /** Start of the minute the events fall in. */
    bucket: Date;
    /** How many identical events happened in that minute. */
    count: number;
    /** User agent of the latest event. */
    userAgent: string | null;
    /** Request path of the latest event. */
    path: string | null;
    /** Extra context, e.g. which limiter was hit. */
    detail: string | null;
}

/**
 * How often, in milliseconds, the buffer is written to the database (15 seconds).
 */
const FLUSH_INTERVAL_MS = 15 * 1000;
/** Upper bound on distinct pending rows, so a spoofed-address flood can't grow memory without limit. */
const MAX_PENDING = 5000;
/**
 * How long events are kept, in days, before the periodic purge removes them.
 */
const RETENTION_DAYS = 30;

/** Buffers and persists security events. */
export class SecurityEventService {
    /**
     * Events not yet written, keyed by type, address and minute so a flood becomes one counted row.
     */
    private pending = new Map<string, Pending>();
    /**
     * Called for every recorded event; the automatic blocker listens here.
     */
    private observer: ((type: SecurityEventType, ip: string | undefined, detail?: string) => void) | null = null;
    /**
     * Timer of the periodic flush; null while stopped.
     */
    private timer: NodeJS.Timeout | null = null;
    /**
     * Where events are written.
     */
    private readonly repo: SecurityRepository;

    /**
     * @param pool Database pool.
     * @param logger Server logger.
     * @param enabled Whether the admin portal is on.
     */
    public constructor(pool: Pool, private readonly logger: Logger, private readonly enabled: boolean) {
        this.repo = new SecurityRepository(pool);
    }

    /** @param observer Told about every event as it happens (the automatic IP blocker). */
    public setObserver(observer: (type: SecurityEventType, ip: string | undefined, detail?: string) => void): void {
        this.observer = observer;
    }

    /**
     * Notes one event.
     * @param type What happened.
     * @param req The request it happened on.
     * @param detail Short extra context (e.g. which limiter).
     */
    public record(type: SecurityEventType, req: {ip?: string; method?: string; headers?: Request["headers"]; originalUrl?: string; res?: {locals?: Record<string, unknown>}}, detail?: string): void {
        // Failed logins are already logged where they are audited (vaultisse.auth / vaultisse.admin); only the
        // events nothing else writes are logged here, so a SIEM doesn't count one attack twice. Logged even
        // while the admin portal is off: a SIEM wants these whether or not anyone reads the portal's page.
        if (type === "rate_limited" || type === "blocked_ip_hit") {
            // Tells the request logger this response is already in the log, so it isn't written twice.
            if (req.res?.locals) {
                req.res.locals.eventLogged = true;
            }
            logEvent({
                dataset: "vaultisse.security",
                component: detail?.startsWith("admin") ? "admin" : "api",
                action: type,
                outcome: "failure",
                reason: detail,
                message: type === "rate_limited" ? `Request refused by the ${detail ?? "request"} rate limiter ip=${req.ip ?? "-"}` : `Request from a blocked address refused ip=${req.ip ?? "-"}`,
                ip: req.ip,
                http: {method: req.method ?? "-", path: req.originalUrl ? req.originalUrl.split("?")[0] : "-", status: type === "rate_limited" ? 429 : 403,
                    userAgent: typeof req.headers?.["user-agent"] === "string" ? req.headers["user-agent"] : undefined},
            });
        }
        if (!this.enabled) {
            return;
        }
        const ip = req.ip ?? "unknown";
        this.observer?.(type, req.ip, detail);
        const bucket = new Date(Math.floor(Date.now() / 60000) * 60000);
        const key = `${type}|${ip}|${bucket.getTime()}`;
        const existing = this.pending.get(key);
        if (existing) {
            existing.count++;
            return;
        }
        if (this.pending.size >= MAX_PENDING) {
            return;
        }
        this.pending.set(key, {
            type,
            ip,
            bucket,
            count: 1,
            userAgent: typeof req.headers?.["user-agent"] === "string" ? req.headers["user-agent"] : null,
            path: req.originalUrl ? req.originalUrl.split("?")[0] : null,
            detail: detail ?? null,
        });
    }

    /** Starts the periodic flush (and daily purge of old events). */
    public start(): void {
        if (!this.enabled || this.timer) {
            return;
        }
        this.timer = setInterval(() => void this.flush(), FLUSH_INTERVAL_MS);
        this.timer.unref();
    }

    /** Stops the periodic flush and writes what is pending. */
    public async stop(): Promise<void> {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        await this.flush();
    }

    /** Writes pending events to the database. Failures are logged and the events dropped. */
    public async flush(): Promise<void> {
        if (this.pending.size === 0) {
            return;
        }
        const rows = [...this.pending.values()];
        this.pending = new Map();
        try {
            await this.repo.addEvents(rows);
        } catch (error) {
            this.logger.error(`Saving security events failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    /** Deletes events past the retention window. */
    public async purgeOld(): Promise<void> {
        try {
            await this.repo.purgeEvents(new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000));
        } catch (error) {
            this.logger.error(`Purging security events failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
}
