/**
 * Gives every request a correlation id and remembers who it came from, for the whole time it is served.
 *
 * Every structured log record written while the request is handled (the request log, sign-in and audit
 * events written deep inside repositories, rate-limit hits) then carries the same `trace.id`, so one
 * incident can be followed from the reverse proxy's log through the app's. The id is also returned to the
 * client as the `X-Request-Id` response header, which makes "it failed at 14:03" answerable.
 *
 * `X-Request-Id` from the caller and Cloudflare's `CF-IPCountry` are only believed when `TRUST_PROXY=true`
 * (a proxy we trust set them); otherwise anybody could put a made-up id or country in the logs.
 */
import {randomUUID} from "crypto";
import {NextFunction, Request, Response} from "express";
import {runWithRequestContext} from "../utils/EventLog";

/**
 * Shape an incoming request id must have to be reused (8-64 letters, digits, dot, underscore or
 * dash); anything else is replaced by a generated id, so a client cannot inject odd characters into
 * the logs.
 */
const REQUEST_ID = /^[A-Za-z0-9._-]{8,64}$/;

/**
 * @returns Express middleware; register it first so everything after it runs inside the context.
 */
export function requestContext() {
    return (req: Request, res: Response, next: NextFunction): void => {
        const trusted = process.env.TRUST_PROXY === "true";
        const incomingId = req.headers["x-request-id"];
        const requestId = trusted && typeof incomingId === "string" && REQUEST_ID.test(incomingId) ? incomingId : randomUUID();
        const rawCountry = trusted ? req.headers["cf-ipcountry"] : undefined;
        const country = typeof rawCountry === "string" && /^[A-Za-z]{2}$/.test(rawCountry) ? rawCountry.toUpperCase() : undefined;

        res.setHeader("X-Request-Id", requestId);
        runWithRequestContext({requestId, ip: req.ip, country}, next);
    };
}
