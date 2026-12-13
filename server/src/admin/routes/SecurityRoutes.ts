/**
 * Security overview (mounted at `/api/admin/security`).
 *
 *  GET    /summary          events of the last 24h by type, locked accounts, blocked addresses, live traffic
 *  GET    /traffic          requests per minute for the last hour and the busiest addresses right now
 *  GET    /events           ?type=&ip=&page=  aggregated per address and minute
 *  GET    /top-ips          ?hours=  the addresses behind most security events
 *  GET    /lockouts         accounts currently locked after failed logins;  POST /lockouts/:userId/clear
 *  GET    /blocked-ips      POST `{ip, reason?, hours?}`  DELETE /blocked-ips/:ip
 *  GET    /sessions         live sessions of the regular users;  POST /sessions/:id/revoke
 *
 * About DDoS: this app can show a flood and who is behind it, and refuse addresses on the blocklist, but it
 * can't absorb a real distributed attack. That has to be stopped in front of it (CDN / reverse proxy / firewall).
 */
import net from "net";
import {Router} from "express";
import {Pool} from "pg";
import {ConflictError, NotFoundError, ValidationError} from "../../errors/DomainError";
import {appService} from "../../AppService";
import {handle, idParam, paging, text} from "../http";
import {requireSuperadmin} from "../middleware";
import {SecurityRepository} from "../repositories/SecurityRepository";
import {AdminAuditService} from "../services/AdminAuditService";

/**
 * Milliseconds in an hour.
 */
const HOUR_MS = 60 * 60 * 1000;

/**
 * @param pool Database pool.
 * @param audit Admin audit trail.
 * @returns The router.
 */
export function securityRoutes(pool: Pool, audit: AdminAuditService): Router {
    const router = Router();
    const repo = new SecurityRepository(pool);

    /**
     * `GET /api/admin/security/summary` - Security figures of the last 24 hours (events per kind,
     * blocked addresses, locked accounts).
     */
    router.get("/summary", handle(async (_req, res) => {
        await appService.getSecurityEvents().flush();
        const since = new Date(Date.now() - 24 * HOUR_MS);
        const series = appService.getTrafficMonitor().series();
        const lastHour = series.reduce((sum, point) => ({
            total: sum.total + point.total, clientErrors: sum.clientErrors + point.clientErrors,
            serverErrors: sum.serverErrors + point.serverErrors, rateLimited: sum.rateLimited + point.rateLimited,
        }), {total: 0, clientErrors: 0, serverErrors: 0, rateLimited: 0});
        res.json({
            events24h: await repo.countByType(since),
            lockedAccounts: (await repo.listLockouts()).length,
            blockedIps: (await repo.listBlockedIps()).length,
            lastHour,
        });
    }));

    /**
     * `GET /api/admin/security/traffic` - Recent request volume per minute and the busiest client
     * addresses from the in-memory traffic monitor.
     */
    router.get("/traffic", handle(async (_req, res) => {
        const monitor = appService.getTrafficMonitor();
        res.json({series: monitor.series(), topIps: monitor.topIps(15)});
    }));

    /**
     * `GET /api/admin/security/events` - Paged list of recorded security events, filterable by type
     * and address.
     */
    router.get("/events", handle(async (req, res) => {
        await appService.getSecurityEvents().flush();
        const {page, pageSize, limit, offset} = paging(req);
        const {rows, total} = await repo.listEvents({type: text(req.query.type), ip: text(req.query.ip)}, limit, offset);
        res.json({items: rows, total, page, pageSize});
    }));

    /**
     * `GET /api/admin/security/top-ips?hours=` - The addresses that caused the most security events
     * in the last 1-720 hours.
     */
    router.get("/top-ips", handle(async (req, res) => {
        await appService.getSecurityEvents().flush();
        const hours = Math.min(24 * 30, Math.max(1, Math.floor(Number(req.query.hours)) || 24));
        res.json({items: await repo.topIps(new Date(Date.now() - hours * HOUR_MS), 20)});
    }));

    /**
     * `GET /api/admin/security/lockouts` - Accounts currently locked out after too many failed
     * sign-ins.
     */
    router.get("/lockouts", handle(async (_req, res) => {
        res.json({items: await repo.listLockouts()});
    }));

    /**
     * `POST /api/admin/security/lockouts/:userId/clear` - Lifts the lockout of an account
     * (superadmin only).
     */
    router.post("/lockouts/:userId/clear", requireSuperadmin, handle(async (req, res) => {
        const userId = idParam(req, "userId");
        if (!(await repo.clearLockout(userId))) {
            throw new NotFoundError("Account not found.");
        }
        await audit.record(req, "security.clear_lockout", {entityType: "user", entityId: userId});
        res.json({message: "Lockout cleared."});
    }));

    /**
     * `GET /api/admin/security/blocked-ips` - Lists the blocked IP addresses.
     */
    router.get("/blocked-ips", handle(async (_req, res) => {
        res.json({items: await repo.listBlockedIps()});
    }));

    /**
     * `POST /api/admin/security/blocked-ips` - Blocks an IP address, optionally for a limited time
     * and with a reason (superadmin only).
     */
    router.post("/blocked-ips", requireSuperadmin, handle(async (req, res) => {
        const ip = text(req.body?.ip);
        if (!ip || net.isIP(ip) === 0) {
            throw new ValidationError("Enter a valid IPv4 or IPv6 address.");
        }
        if (ip === req.ip) {
            throw new ConflictError("That is your own address - blocking it would lock you out.");
        }
        const hours = req.body?.hours === undefined || req.body?.hours === null || req.body?.hours === "" ? null : Number(req.body.hours);
        if (hours !== null && (!Number.isFinite(hours) || hours <= 0 || hours > 24 * 365)) {
            throw new ValidationError("Hours must be a positive number, or empty for no end.");
        }
        const reason = text(req.body?.reason)?.slice(0, 200) ?? null;
        await repo.blockIp(ip, reason, req.admin!.id, hours === null ? null : new Date(Date.now() + hours * HOUR_MS));
        await appService.getBlockedIps().refresh();
        await audit.record(req, "security.block_ip", {entityType: "ip", entityLabel: ip, metadata: {reason, hours}});
        void appService.getWebhooks().emit("ip.blocked", {title: `Address blocked: ${ip}`, lines: [`${req.admin!.email} blocked it ${hours === null ? "with no end" : `for ${hours} hours`}.`, ...(reason ? [`Reason: ${reason}`] : [])]});
        res.status(201).json({items: await repo.listBlockedIps()});
    }));

    /**
     * `DELETE /api/admin/security/blocked-ips/:ip` - Removes an address from the blocklist
     * (superadmin only).
     */
    router.delete("/blocked-ips/:ip", requireSuperadmin, handle(async (req, res) => {
        const ip = String(req.params.ip);
        if (!(await repo.unblockIp(ip))) {
            throw new NotFoundError("That address isn't blocked.");
        }
        await appService.getBlockedIps().refresh();
        await audit.record(req, "security.unblock_ip", {entityType: "ip", entityLabel: ip});
        res.json({items: await repo.listBlockedIps()});
    }));

    /**
     * `GET /api/admin/security/sessions` - Paged list of the users' sessions active during the last
     * 30 days.
     */
    router.get("/sessions", handle(async (req, res) => {
        const {page, pageSize, limit, offset} = paging(req);
        const {rows, total} = await repo.listActiveUserSessions(new Date(Date.now() - 30 * 24 * HOUR_MS), limit, offset);
        res.json({items: rows, total, page, pageSize});
    }));

    /**
     * `POST /api/admin/security/sessions/:id/revoke` - Signs a user session out (superadmin only).
     */
    router.post("/sessions/:id/revoke", requireSuperadmin, handle(async (req, res) => {
        const id = idParam(req);
        if (!(await repo.revokeUserSession(id))) {
            throw new NotFoundError("Session not found.");
        }
        await audit.record(req, "security.revoke_session", {entityType: "session", entityId: id});
        res.json({message: "Session ended."});
    }));

    return router;
}
