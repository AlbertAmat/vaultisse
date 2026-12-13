/**
 * Vault (library) management and plans (mounted at `/api/admin`).
 *
 * Like the accounts, vaults are only ever shown as metadata - name, members, counts, size - never their content.
 *
 *  GET    /vaults             ?search=&status=active|suspended|pending_deletion&page=&pageSize=
 *  GET    /vaults/:id         vault, members, usage and the plan in force
 *  POST   /vaults/:id/suspend / unsuspend
 *  PUT    /vaults/:id/plan    `{planId: number | null}`
 *  DELETE /vaults/:id         `{confirm: "<vault name>", immediate?}` [fresh verification]
 *
 *  GET/POST /plans, PUT/DELETE /plans/:id, PUT /plans/default `{planId | null}`
 *
 * Example:
 *   POST /api/admin/vaults/5/transfer   (fresh verification)   {"toUserId": 9, "previous": "demote"}     previous: keep | demote | remove
 *     -> {"vault": "Alice's library", "newAdmin": "bob", "changed": 1}
 *   GET  /api/admin/vaults/5/content   -> {"vault": {...}, "counts": {"books": 312, "copies": 312, "files": 4, "history": 87, "customers": 24, ...}}   (counts only)
 *   POST /api/admin/vaults/5/clear     (fresh verification)   {"scopes": ["authors", "categories"], "confirm": "Alice's library"}
 *     -> {"removed": {"authors": 38, "categories": 9}, "counts": {...}}
 */
import {Router} from "express";
import {Pool} from "pg";
import {ConflictError, NotFoundError, ValidationError} from "../../errors/DomainError";
import {handle, idParam, paging, text} from "../http";
import {requireFreshAuth, requireSuperadmin} from "../middleware";
import {PlanRepository} from "../repositories/PlanRepository";
import {PlatformRepository} from "../repositories/PlatformRepository";
import {VaultSupportService} from "../services/VaultSupportService";
import {AdminAuditService} from "../services/AdminAuditService";
import {DeletionService} from "../services/DeletionService";
import {QuotaService} from "../services/QuotaService";

/** A limit is either absent (unlimited) or a non-negative whole number. */
function limit(value: unknown, label: string, min: number): number | null {
    if (value === null || value === undefined || value === "") {
        return null;
    }
    const number = Number(value);
    if (!Number.isInteger(number) || number < min) {
        throw new ValidationError(`${label} must be a whole number of at least ${min}, or empty for unlimited.`);
    }
    return number;
}

/**
 * @param pool Database pool.
 * @param audit Admin audit trail.
 * @param deletions Deletion service.
 * @returns The router.
 */
export function vaultsRoutes(pool: Pool, audit: AdminAuditService, deletions: DeletionService): Router {
    const router = Router();
    const platform = new PlatformRepository(pool);
    const vaultSupport = new VaultSupportService(pool);
    const plans = new PlanRepository(pool);

    /**
     * Loads a vault or fails.
     *
     * @param id Vault id.
     * @returns The vault.
     * @throws NotFoundError When it does not exist.
     */
    const requireVault = async (id: number) => {
        const vault = await platform.findVault(id);
        if (!vault) {
            throw new NotFoundError("Vault not found.");
        }
        return vault;
    };

    /**
     * `GET /api/admin/vaults?search=&status=` - Paged list of vaults with their plan, members and
     * usage.
     */
    router.get("/vaults", handle(async (req, res) => {
        const {page, pageSize, limit: take, offset} = paging(req);
        const status = text(req.query.status);
        if (status && status !== "active" && status !== "suspended" && status !== "pending_deletion") {
            throw new ValidationError("Unknown status.");
        }
        const {rows, total} = await platform.listVaults({search: text(req.query.search), status: status as "active" | "suspended" | "pending_deletion" | undefined}, take, offset);
        res.json({items: rows, total, page, pageSize});
    }));

    /**
     * `GET /api/admin/vaults/:id` - One vault with its members.
     */
    router.get("/vaults/:id", handle(async (req, res) => {
        const id = idParam(req);
        const vault = await requireVault(id);
        const [members, usage, plan] = await Promise.all([
            platform.vaultMembers(id),
            QuotaService.usage(pool, id),
            plans.effectiveForVault(id),
        ]);
        res.json({vault, members, usage, plan});
    }));

    /**
     * `POST /api/admin/vaults/:id/suspend` - Suspends a vault, which blocks access to it for its
     * members, with an optional reason (superadmin only).
     */
    router.post("/vaults/:id/suspend", requireSuperadmin, handle(async (req, res) => {
        const id = idParam(req);
        const vault = await requireVault(id);
        if (vault.suspendedReason === "pending_deletion") {
            throw new ConflictError("A deletion is scheduled for this vault; cancel it under Deletions first.");
        }
        await platform.setVaultSuspended(id, true, "admin");
        await audit.record(req, "vault.suspend", {entityType: "vault", entityId: id, entityLabel: vault.name, metadata: {reason: text(req.body?.reason)?.slice(0, 200)}});
        res.json({vault: await platform.findVault(id)});
    }));

    /**
     * `POST /api/admin/vaults/:id/unsuspend` - Lifts a suspension (superadmin only).
     */
    router.post("/vaults/:id/unsuspend", requireSuperadmin, handle(async (req, res) => {
        const id = idParam(req);
        const vault = await requireVault(id);
        if (vault.suspendedReason === "pending_deletion") {
            throw new ConflictError("A deletion is scheduled for this vault; cancel it under Deletions instead.");
        }
        await platform.setVaultSuspended(id, false, null);
        await audit.record(req, "vault.unsuspend", {entityType: "vault", entityId: id, entityLabel: vault.name});
        res.json({vault: await platform.findVault(id)});
    }));

    /**
     * `PUT /api/admin/vaults/:id/plan` - Assigns a plan to a vault, or removes the assignment so
     * the default plan applies (superadmin only).
     */
    router.put("/vaults/:id/plan", requireSuperadmin, handle(async (req, res) => {
        const id = idParam(req);
        const vault = await requireVault(id);
        const planId = req.body?.planId === null || req.body?.planId === undefined ? null : Number(req.body.planId);
        if (planId !== null && (!Number.isInteger(planId) || !(await plans.find(planId)))) {
            throw new NotFoundError("Plan not found.");
        }
        await platform.setVaultPlan(id, planId);
        await audit.record(req, "vault.set_plan", {entityType: "vault", entityId: id, entityLabel: vault.name, metadata: {planId}});
        res.json({vault: await platform.findVault(id)});
    }));

    /**
     * `DELETE /api/admin/vaults/:id` - Schedules a vault for deletion after the grace period
     * (superadmin only, needs recent re-authentication).
     */
    router.delete("/vaults/:id", requireSuperadmin, requireFreshAuth, handle(async (req, res) => {
        const id = idParam(req);
        const vault = await requireVault(id);
        if (req.body?.confirm !== vault.name) {
            throw new ValidationError(`Type the vault's name (${vault.name}) to confirm.`);
        }
        const result = await deletions.requestVaultDeletion(req.admin!.id, id, req.body?.immediate === true);
        await audit.record(req, result.executed ? "vault.delete" : "vault.schedule_delete", {
            entityType: "vault", entityId: id, entityLabel: vault.name, metadata: {executeAfter: result.executeAfter, deletionId: result.deletionId},
        });
        res.json(result);
    }));

    /**
     * `POST /api/admin/vaults/:id/transfer` - Makes another member the vault's admin; the previous
     * admin keeps or loses their access depending on `previous` (superadmin only, needs recent
     * re-authentication).
     */
    router.post("/vaults/:id/transfer", requireSuperadmin, requireFreshAuth, handle(async (req, res) => {
        const id = idParam(req);
        const toUserId = Number(req.body?.toUserId);
        if (!Number.isInteger(toUserId)) {
            throw new ValidationError("Choose the member who takes over.");
        }
        const result = await vaultSupport.transfer(id, toUserId, req.body?.previous ?? "keep");
        await audit.record(req, "vault.transfer", {entityType: "vault", entityId: id, entityLabel: result.vault, metadata: {newAdmin: result.newAdmin, previous: req.body?.previous ?? "keep", changed: result.changed}});
        res.json(result);
    }));

    /**
     * `GET /api/admin/vaults/:id/content` - What the vault holds (books, copies, loans, ...), so an
     * admin can see what a clear would remove.
     */
    router.get("/vaults/:id/content", handle(async (req, res) => {
        res.json(await vaultSupport.counts(idParam(req)));
    }));

    /**
     * `POST /api/admin/vaults/:id/clear` - Empties the chosen parts of a vault; the admin must type
     * the vault's name to confirm (superadmin only, needs recent re-authentication).
     */
    router.post("/vaults/:id/clear", requireSuperadmin, requireFreshAuth, handle(async (req, res) => {
        const id = idParam(req);
        const {vault} = await vaultSupport.counts(id);
        if (req.body?.confirm !== vault.name) {
            throw new ValidationError(`Type the name of the vault (${vault.name}) to confirm.`);
        }
        const removed = await vaultSupport.clear(id, req.body?.scopes);
        await audit.record(req, "vault.clear", {entityType: "vault", entityId: id, entityLabel: vault.name, metadata: {scopes: req.body?.scopes, removed}});
        res.json({removed, ...(await vaultSupport.counts(id))});
    }));

    /**
     * `GET /api/admin/plans` - Lists the plans with the number of vaults using each.
     */
    router.get("/plans", handle(async (_req, res) => {
        res.json({items: await plans.list()});
    }));

    /**
     * Validates the body of a plan request: name and the three optional limits.
     *
     * @param body Parsed JSON body.
     * @returns The cleaned fields.
     * @throws ValidationError When a field is invalid.
     */
    const planFields = (body: any) => {
        const name = text(body?.name);
        if (!name || name.length > 60) {
            throw new ValidationError("Enter a plan name (up to 60 characters).");
        }
        return {
            name,
            maxBooks: limit(body?.maxBooks, "Book limit", 0),
            maxMembers: limit(body?.maxMembers, "Member limit", 1),
            maxStorageMb: limit(body?.maxStorageMb, "Storage limit", 0),
        };
    };

    /**
     * `POST /api/admin/plans` - Creates a plan with a unique code (superadmin only).
     */
    router.post("/plans", requireSuperadmin, handle(async (req, res) => {
        const code = text(req.body?.code)?.toLowerCase();
        if (!code || !/^[a-z0-9_-]{1,30}$/.test(code)) {
            throw new ValidationError("The code is 1-30 letters, digits, - or _.");
        }
        const fields = planFields(req.body);
        let id: number;
        try {
            id = await plans.create({code, ...fields});
        } catch (error: any) {
            if (error?.code === "23505") {
                throw new ConflictError("A plan with that code already exists.");
            }
            throw error;
        }
        await audit.record(req, "plan.create", {entityType: "plan", entityId: id, entityLabel: fields.name});
        res.status(201).json({plan: await plans.find(id)});
    }));

    // Registered before "/plans/:id" so "default" isn't read as an id.
    router.put("/plans/default", requireSuperadmin, handle(async (req, res) => {
        const planId = req.body?.planId === null || req.body?.planId === undefined ? null : Number(req.body.planId);
        if (planId !== null && (!Number.isInteger(planId) || !(await plans.find(planId)))) {
            throw new NotFoundError("Plan not found.");
        }
        await plans.setDefault(planId);
        await audit.record(req, "plan.set_default", {entityType: "plan", entityId: planId ?? undefined});
        res.json({items: await plans.list()});
    }));

    /**
     * `PUT /api/admin/plans/:id` - Updates a plan's name and limits (superadmin only).
     */
    router.put("/plans/:id", requireSuperadmin, handle(async (req, res) => {
        const id = idParam(req);
        const plan = await plans.find(id);
        if (!plan) {
            throw new NotFoundError("Plan not found.");
        }
        await plans.update(id, planFields(req.body));
        await audit.record(req, "plan.update", {entityType: "plan", entityId: id, entityLabel: plan.name});
        res.json({plan: await plans.find(id)});
    }));

    /**
     * `DELETE /api/admin/plans/:id` - Deletes a plan that no vault uses (superadmin only).
     */
    router.delete("/plans/:id", requireSuperadmin, handle(async (req, res) => {
        const id = idParam(req);
        const plan = await plans.find(id);
        if (!plan) {
            throw new NotFoundError("Plan not found.");
        }
        await plans.remove(id);
        await audit.record(req, "plan.delete", {entityType: "plan", entityId: id, entityLabel: plan.name, metadata: {vaultsAffected: plan.vaultCount}});
        res.json({message: "Plan deleted. Its vaults now use the default plan."});
    }));

    return router;
}
