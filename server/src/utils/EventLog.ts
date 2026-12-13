/**
 * Structured security/audit events for the server log (and from there for a SIEM such as Wazuh).
 *
 * Every event carries the same fields, named after the Elastic Common Schema where one fits:
 *
 *   event.dataset   which stream:  vaultisse.auth (user sign-ins), vaultisse.admin (the admin audit trail),
 *                                  vaultisse.security (rate limiting, blocked addresses), vaultisse.http (requests),
 *                                  vaultisse.activity (what signed-in users do: downloads, imports, vault and account changes),
 *                                  vaultisse.opds (the token-protected catalogue feed)
 *   event.category  authentication | configuration | intrusion_detection | web
 *   event.action    what happened (`login_failed`, `user.disable`, `rate_limited`, ...)
 *   event.outcome   success | failure
 *   event.reason    why, when known (`bad password`, `locked`, `2fa`)
 *   trace.id        request id (also the X-Request-Id response header), the same on every record of one request
 *   source.geo.country_iso_code   country a trusted proxy/CDN reports (Cloudflare CF-IPCountry), when TRUST_PROXY=true
 *   source.ip       client address;  `srcip` repeats it at the top level because that is the field name the
 *                   Wazuh JSON decoder turns into its own source address (needed for active response)
 *   user.id / user.name / user.type (user | admin)
 *   entity.type / entity.id / entity.label   what an admin action was done to
 *   component       api (the app) or admin (the admin portal)
 *
 * The database tables (`activity_log`, `admin_audit_log`) stay the source of truth; this is a copy that
 * leaves the host. Secrets never go in: values under keys that look like one are replaced.
 *
 * Nothing here imports the app, so repositories can call it without an import cycle. Until
 * {@link setEventLogger} runs (tests, scripts) events are dropped.
 */
import {AsyncLocalStorage} from "async_hooks";
import {Logger} from "./Logger";

/**
 * The source of an event, which also decides its ECS-style category (see {@link CATEGORY}):
 * authentication, admin console, security monitoring, HTTP access, user activity or OPDS access.
 */
export type EventDataset = "vaultisse.auth" | "vaultisse.admin" | "vaultisse.security" | "vaultisse.http" | "vaultisse.activity" | "vaultisse.opds";

/**
 * A structured security/audit event as written to the server log.
 */
export interface LogEvent {
    /** Which subsystem produced the event. */
    dataset: EventDataset;
    /** Dotted or snake_case action name. */
    action: string;
    /** Whether the action worked or was refused. */
    outcome: "success" | "failure";
    /** One human-readable line. Keep personal data out of it: put it in the fields. */
    message: string;
    /** Why it failed or was refused, in a few words. */
    reason?: string;
    /** Which server the event came from; defaults to `api`. */
    component?: "api" | "admin";
    /** Client IP address the event came from. */
    ip?: string | null;
    /** Who acted: id and name, and whether it was an app user or an admin. */
    user?: {id?: number | string | null; name?: string | null; type?: "user" | "admin"};
    /** The record the action was done to. */
    entity?: {type?: string | null; id?: number | null; label?: string | null};
    /** HTTP request details for access events. */
    http?: {method: string; path: string; status: number; durationMs?: number; userAgent?: string};
    /** Free-form context (the audit entry's metadata). Secrets are redacted, long strings cut. */
    details?: Record<string, unknown>;
    /** Defaults to `warn` for a failure and `info` otherwise. */
    level?: "info" | "warn" | "error";
    /** Overrides the dataset's default `event.category`. */
    category?: string;
}

/**
 * ECS event category of each dataset, written to the `event.category` field so log shippers can
 * classify events.
 */
const CATEGORY: Record<EventDataset, string> = {
    "vaultisse.auth": "authentication",
    "vaultisse.admin": "configuration",
    "vaultisse.security": "intrusion_detection",
    "vaultisse.http": "web",
    "vaultisse.activity": "iam",
    "vaultisse.opds": "web",
};

/** What the middleware in RequestContextMiddleware knows about the request being served; every event written meanwhile carries it. */
export interface RequestContext {
    /** Correlation id, also sent to the client as `X-Request-Id`. */
    requestId: string;
    /** Client address as Express resolved it. */
    ip?: string;
    /** Two-letter country the CDN/proxy reports (Cloudflare `CF-IPCountry`); only taken from a trusted proxy. */
    country?: string;
}

/**
 * Holds the {@link RequestContext} of the request being served; set by the request-context
 * middleware and readable anywhere below it, including repositories, without being passed along.
 */
const requestContext = new AsyncLocalStorage<RequestContext>();

/**
 * Runs `fn` so that events logged anywhere inside it (repositories included) carry this request's id and address.
 * @param context The request's context.
 * @param fn What to run, normally Express's `next`.
 * @returns Whatever `fn` returns.
 */
export function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
    return requestContext.run(context, fn);
}

/**
 * Captures the current request context so `fn` can run later (an `res.on("finish")` callback, say) with it
 * restored; event emitters don't reliably carry the async context of whoever registered the listener.
 * @param fn What to run later.
 * @returns A function that runs `fn` inside the captured context (or plain `fn` when there is none).
 */
export function bindRequestContext<A extends unknown[]>(fn: (...args: A) => void): (...args: A) => void {
    const captured = requestContext.getStore();
    return captured ? (...args: A) => requestContext.run(captured, () => fn(...args)) : fn;
}

/** @returns The context of the request being served, if any. */
export function currentRequestContext(): RequestContext | undefined {
    return requestContext.getStore();
}

/**
 * Names of fields whose value is replaced by `[redacted]` before logging (passwords, tokens,
 * cookies, keys, ...).
 */
const SECRET_KEY = /pass|secret|token|authorization|cookie|api.?key|otp|totp|credential/i;
/**
 * Longest string kept in an event's details; longer values are cut and end with `...`.
 */
const MAX_VALUE_CHARS = 300;
/**
 * How deep nested details are followed before the rest is dropped.
 */
const MAX_DEPTH = 3;

/**
 * The server logger that events are written to; set once at start-up by {@link setEventLogger}.
 */
let sink: Logger | null = null;

/** @param logger Where events are written (the server logger), or null to drop them. */
export function setEventLogger(logger: Logger | null): void {
    sink = logger;
}

/** @returns The logger's `LOG_FAILED_USERNAMES` setting; on (the default) while no logger is set. */
export function logsFailedUsernames(): boolean {
    return sink?.logsFailedUsernames() ?? true;
}

/**
 * @param value Anything from an audit entry's metadata.
 * @param depth How deep we are.
 * @returns A copy that is safe to ship: secret-looking keys masked, strings shortened, depth limited.
 */
function sanitize(value: unknown, depth = 0): unknown {
    if (typeof value === "string") {
        return value.length > MAX_VALUE_CHARS ? `${value.slice(0, MAX_VALUE_CHARS)}...` : value;
    }
    if (value === null || typeof value !== "object") {
        return value;
    }
    if (depth >= MAX_DEPTH) {
        return "[truncated]";
    }
    if (Array.isArray(value)) {
        return value.slice(0, 20).map((item) => sanitize(item, depth + 1));
    }
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
        out[key] = SECRET_KEY.test(key) ? "[redacted]" : sanitize(item, depth + 1);
    }
    return out;
}

/**
 * Writes one structured event to the server log. Never throws: logging must not break the action it describes.
 * @param event What happened.
 */
export function logEvent(event: LogEvent): void {
    if (!sink) {
        return;
    }
    try {
        const level = event.level ?? (event.outcome === "failure" ? "warn" : "info");
        const category = event.category ?? (event.dataset === "vaultisse.admin" && event.action.startsWith("auth.") ? "authentication" : CATEGORY[event.dataset]);
        const context = currentRequestContext();
        const ip = event.ip ?? context?.ip;
        const fields: Record<string, unknown> = {
            event: {kind: "event", dataset: event.dataset, category, action: event.action, outcome: event.outcome, reason: event.reason},
            component: event.component ?? "api",
        };
        if (ip) {
            fields.source = {ip, ...(context?.country ? {geo: {country_iso_code: context.country}} : {})};
            fields.srcip = ip;
        }
        if (context?.requestId) {
            fields.trace = {id: context.requestId};
        }
        if (event.user && (event.user.id != null || event.user.name)) {
            fields.user = {id: event.user.id == null ? undefined : String(event.user.id), name: event.user.name ?? undefined, type: event.user.type};
        }
        if (event.entity && (event.entity.type || event.entity.id != null)) {
            fields.entity = {type: event.entity.type ?? undefined, id: event.entity.id ?? undefined, label: event.entity.label ?? undefined};
        }
        if (event.http) {
            fields.http = {request: {method: event.http.method}, response: {status_code: event.http.status}, duration_ms: event.http.durationMs};
            fields.url = {path: event.http.path};
            if (event.http.userAgent) {
                fields.user_agent = {original: event.http.userAgent.slice(0, 200)};
            }
        }
        if (event.details && Object.keys(event.details).length > 0) {
            fields.details = sanitize(event.details);
        }
        sink.log(level, event.message, fields);
    } catch (error) {
        process.stderr.write(`Writing a log event failed: ${error}\n`);
    }
}
