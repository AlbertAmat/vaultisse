/**
 * The System page (mounted at `/api/admin/system`; the short `/system` summary lives in SettingsRoutes).
 *
 *  GET  /details        installed version and update status, database (connection, status, size, tables),
 *                       the migrations that were run and when, and the runtime
 *  POST /check-updates  ask GitHub again now
 */
import {Router} from "express";
import {appService} from "../../AppService";
import {handle} from "../http";

/** @returns The router. */
export function systemRoutes(): Router {
    const router = Router();

    /**
     * `GET /api/admin/system/details` - Detailed runtime information: versions, migrations,
     * database figures and update status.
     */
    router.get("/details", handle(async (_req, res) => {
        const info = appService.getSystemInfo();
        const [version, database, migrations] = await Promise.all([
            appService.getUpdateChecker().status(),
            info.database(),
            info.migrations().catch(() => []),
        ]);
        res.json({
            instanceUuid: appService.getInstanceUuid(),
            version,
            database,
            migrations: {items: migrations, total: migrations.length},
            runtime: info.runtime(),
        });
    }));

    /**
     * `POST /api/admin/system/check-updates` - Forces a fresh look-up of the latest release and
     * returns the update status.
     */
    router.post("/check-updates", handle(async (_req, res) => {
        res.json(await appService.getUpdateChecker().status(true));
    }));

    return router;
}
