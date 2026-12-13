/**
 * `audited(action)` - route middleware that writes a structured `vaultisse.activity` event for what a signed-in
 * user did: downloaded an ebook, imported a library, deleted a vault, changed a member's role, turned two-factor
 * off, and so on. It fires when the response is sent and records whether the action worked (2xx/3xx) or was
 * refused or failed (4xx/5xx), so a SIEM sees both a data grab and the probing that came before it (a download
 * of a file in someone else's vault answers 404, and that is logged too).
 *
 * Put it right after `requireAuth` and before permission checks and upload handlers, so refusals from those are
 * seen as well. It reads who the user is from the session; it never logs request bodies - only what `details`
 * returns - so give it identifiers and settings, never passwords, tokens or invite links.
 *
 * The request is then not also written as a generic `vaultisse.http` record (that would count one event twice);
 * the activity record carries the status code.
 */
import {NextFunction, Request, RequestHandler, Response} from "express";
import {appService} from "../AppService";
import {bindRequestContext, logEvent} from "../utils/EventLog";
import {safePath} from "./RequestLogMiddleware";

/**
 * Options of the `audited` middleware: how to describe the record the action touched and what extra
 * context to log.
 */
export interface AuditedOptions {
    /** What the action was done to, read from the request (route params) when the response is sent. */
    entity?: (req: Request) => {type: string; id?: number; label?: string} | undefined;
    /** Non-secret context, e.g. the role being granted. */
    details?: (req: Request) => Record<string, unknown> | undefined;
    /** Overrides the default `event.category` (`iam`), e.g. `file` for downloads. */
    category?: string;
}

/** @param value Route param. @returns The integer it holds, or undefined. */
export function intParam(value: unknown): number | undefined {
    const n = Number(value);
    return Number.isInteger(n) ? n : undefined;
}

/**
 * @param action Event name, e.g. `ebook.download`.
 * @param options What to add to the record.
 * @returns Express middleware.
 */
export function audited(action: string, options: AuditedOptions = {}): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
        // Set now, not at the end: the request logger's own "finish" listener runs first and must already know.
        res.locals.eventLogged = true;
        res.on("finish", bindRequestContext(() => {
            let userId: number | undefined;
            try {
                userId = appService.getSessionUser(req);
            } catch {
                userId = undefined;
            }
            const status = res.statusCode;
            const failed = status >= 400;
            const entity = options.entity?.(req);
            logEvent({
                dataset: "vaultisse.activity",
                category: options.category,
                action,
                outcome: failed ? "failure" : "success",
                level: status >= 500 ? "error" : undefined,
                reason: failed ? `HTTP ${status}` : undefined,
                message: `${action} ${failed ? `refused or failed (HTTP ${status})` : "ok"} user=${userId ?? "-"} vault=${req.vaultId ?? "-"} ip=${req.ip}`,
                ip: req.ip,
                user: {id: userId, type: "user"},
                entity: entity ?? (req.vaultId ? {type: "vault", id: req.vaultId} : undefined),
                http: {method: req.method, path: safePath(req), status},
                details: options.details?.(req),
            });
        }));
        next();
    };
}
