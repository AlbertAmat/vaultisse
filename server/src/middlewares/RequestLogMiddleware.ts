/**
 * =============================================================================
 * RequestLogMiddleware
 * =============================================================================
 * Writes one record to the server log for every request that ends in an error
 * status (4xx -> WARN, 5xx -> ERROR), so a failed 2FA code, a rejected upload,
 * a validation error, a probe for a hidden path or a crash can be traced
 * afterwards. Used by the app and by the admin portal (`component` tells them
 * apart in the record).
 *
 * Successful requests are not logged unless `LOG_ACCESS=true`, which turns
 * this into a full access log (INFO) - what web-attack rules in a SIEM such as
 * Wazuh want to see. The health check and the static assets are left out.
 *
 * Each record carries the method, path (query string dropped - it can hold
 * OIDC codes or search terms; the OPDS feed's secret URL token is masked too),
 * status, duration, client IP, user agent, the user id when the request had a
 * valid session (the admin's email for the portal), the active vault, and the
 * error message the server sent back. Request bodies are never logged
 * (passwords, 2FA codes). Responses already logged as a rate-limit or blocked
 * address event (see SecurityEventService) are skipped, so nothing is counted twice.
 */
import {NextFunction, Request, Response} from "express";
import {appService} from "../AppService";
import {bindRequestContext, logEvent} from "../utils/EventLog";

/**
 * Pulls the human-readable error out of a response body: `{error}` or `{message}`
 * JSON, or a plain-text body.
 * @param body Whatever was passed to `res.json()` / `res.send()`.
 * @returns The message, or undefined if the body doesn't carry one.
 */
function extractErrorMessage(body: unknown): string | undefined {
    if (typeof body === "string") {
        // res.json() hands us the already-serialized string on some paths.
        try {
            return extractErrorMessage(JSON.parse(body)) ?? body.slice(0, 300);
        } catch {
            return body.slice(0, 300);
        }
    }
    if (body && typeof body === "object") {
        const {error, message} = body as {error?: unknown; message?: unknown};
        if (typeof error === "string") {
            return error;
        }
        if (typeof message === "string") {
            return message;
        }
    }
    return undefined;
}

/**
 * Resolves the session's user id without ever throwing - requests that fail
 * before login (wrong password, 2FA step) simply have none.
 * @param req Express request.
 * @returns The user id, or undefined.
 */
function sessionUserId(req: Request): number | undefined {
    try {
        return appService.getSessionUser(req);
    } catch {
        return undefined;
    }
}

/**
 * @param req Express request.
 * @returns Its path with no query string (it can hold OIDC codes or search terms) and the OPDS secret token masked.
 */
export function safePath(req: Request): string {
    return req.originalUrl.split("?")[0].replace(/^\/opds\/[^/]+/, "/opds/:token");
}

/** Paths never access-logged: the container health check polls this every few seconds. */
const QUIET_PATHS = new Set(["/api/rest/app/version"]);

/**
 * Builds the middleware.
 * @param component Which server it guards: the app (`api`) or the admin portal (`admin`).
 * @returns Express middleware that logs a request once its response has been sent.
 */
export function requestLogger(component: "api" | "admin" = "api") {
    return (req: Request, res: Response, next: NextFunction): void => {
        const startedAt = Date.now();
        let errorMessage: string | undefined;

        // Capture the message the handler sends, then pass the call through unchanged.
        const originalJson = res.json.bind(res);
        res.json = (body?: unknown) => {
            errorMessage = extractErrorMessage(body);
            return originalJson(body);
        };
        const originalSend = res.send.bind(res);
        res.send = (body?: unknown) => {
            errorMessage ??= extractErrorMessage(body);
            return originalSend(body);
        };

        res.on("finish", bindRequestContext(() => {
            const failed = res.statusCode >= 400;
            const path = safePath(req);
            if (res.locals.eventLogged || (!failed && (!appService.getLogger().logsAccess() || QUIET_PATHS.has(path) || !/^\/(api|opds)\b/.test(path)))) {
                return;
            }
            const admin = (req as Request & {admin?: {id: number; email: string}}).admin;
            const userId = component === "admin" ? admin?.id : sessionUserId(req);
            const durationMs = Date.now() - startedAt;
            const who = component === "admin" ? `admin=${admin?.email ?? "-"}` : `user=${userId ?? "-"} vault=${req.vaultId ?? "-"}`;
            const userAgent = req.headers["user-agent"];
            logEvent({
                dataset: "vaultisse.http",
                component,
                action: "request",
                outcome: failed ? "failure" : "success",
                level: res.statusCode >= 500 ? "error" : failed ? "warn" : "info",
                reason: errorMessage?.slice(0, 200),
                message: `${req.method} ${path} -> ${res.statusCode} (${durationMs}ms) ip=${req.ip} ${who}${errorMessage ? ` | ${errorMessage}` : ""}`,
                ip: req.ip,
                user: component === "admin" ? {id: admin?.id, name: admin?.email, type: "admin"} : {id: userId, type: "user"},
                entity: req.vaultId ? {type: "vault", id: req.vaultId} : undefined,
                http: {method: req.method, path, status: res.statusCode, durationMs, userAgent: typeof userAgent === "string" ? userAgent : undefined},
            });
        }));

        next();
    };
}

/** The app's request logger. */
export const logFailedRequests = requestLogger("api");
