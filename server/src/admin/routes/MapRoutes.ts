/**
 * Map of where people sign in from (mounted at `/api/admin/map`).
 *
 *  GET /logins   ?days=7|30|90|365
 *      The sign-ins of the regular users and the failed attempts of the period, placed on the map by IP address.
 *      Nearby addresses that resolve to the same place are merged into one point.
 *
 * Locations come from an offline database (see GeoLocator): nothing is sent to an outside service. A point shows
 * how many sign-ins and how many different accounts, never who they are. Private and local addresses (Docker, a
 * reverse proxy without TRUST_PROXY) have no place and are only counted.
 *
 * Example:
 *   GET /api/admin/map/logins?days=30
 *     -> {"available": true, "days": 30,
 *         "points": [{"lat": 52.2264, "lon": 0.4841, "city": "Newmarket", "country": "GB", "logins": 31, "failed": 0, "accounts": 1, "addresses": 1, "lastLogin": "..."}],
 *         "countries": [{"country": "GB", "logins": 31, "failed": 0}], "totals": {"logins": 122, "failed": 184, "located": 150, "unlocated": 154, "truncated": false}}
 */
import {Router} from "express";
import {Pool} from "pg";
import {ValidationError} from "../../errors/DomainError";
import {handle} from "../http";
import {geoAvailable, locate} from "../services/GeoLocator";

/**
 * Look-back windows, in days, the login map can show.
 */
const PERIODS = [7, 30, 90, 365];
/**
 * Maximum number of distinct addresses read per query, to bound memory and time on busy instances.
 */
const MAX_ADDRESSES = 5000;

/**
 * One marker on the login map: all the addresses that geolocate to the same coordinates (rounded to
 * two decimals) added up.
 */
interface Point {
    /** Latitude in degrees. */
    lat: number;
    /** Longitude in degrees. */
    lon: number;
    /** City the addresses geolocate to (may be empty). */
    city: string;
    /** Region or state (may be empty). */
    region: string;
    /** Country of the location. */
    country: string;
    /** Successful sign-ins from this location. */
    logins: number;
    /** Distinct accounts that signed in from here (a lower bound, because accounts seen from several addresses cannot be summed). */
    accounts: number;
    /** Failed sign-in attempts from this location. */
    failed: number;
    /** Number of distinct IP addresses merged into this marker. */
    addresses: number;
    /** ISO timestamp of the latest successful sign-in, or null if there was none. */
    lastLogin: string | null;
}

/**
 * @param pool Database pool.
 * @returns The router.
 */
export function mapRoutes(pool: Pool): Router {
    const router = Router();

    /**
     * `GET /api/admin/map/logins?days=` - Geolocated sign-in activity for the map: successful
     * logins (from the activity log) and failures (from the security events) grouped into points,
     * plus how many events could not be located.
     */
    router.get("/logins", handle(async (req, res) => {
        const days = req.query.days === undefined ? 30 : Number(req.query.days);
        if (!PERIODS.includes(days)) {
            throw new ValidationError(`The period must be one of ${PERIODS.join(", ")} days.`);
        }
        const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        const [good, bad] = await Promise.all([
            pool.query(
                `SELECT metadata->>'ip' AS ip, COUNT(*)::int AS logins, COUNT(DISTINCT actor_id)::int AS accounts, MAX(created_date) AS last
                   FROM activity_log WHERE action = 'login' AND created_date >= $1 AND metadata->>'ip' IS NOT NULL
                  GROUP BY 1 ORDER BY logins DESC LIMIT ${MAX_ADDRESSES}`, [since]),
            pool.query(
                `SELECT ip_address AS ip, SUM(count)::int AS failed FROM security_events
                  WHERE type IN ('login_failed', 'login_locked', 'admin_login_failed') AND bucket >= $1
                  GROUP BY 1 ORDER BY failed DESC LIMIT ${MAX_ADDRESSES}`, [since]),
        ]);

        const points = new Map<string, Point>();
        const seen = new Map<string, Set<string>>();
        let located = 0;
        let unlocated = 0;
        let loginsTotal = 0;
        let failedTotal = 0;
        /**
         * Adds the activity of one address to the marker for its location, creating the marker the
         * first time. Addresses that cannot be geolocated are counted in `unlocated` instead.
         *
         * @param ip Client address.
         * @param logins Successful sign-ins from it.
         * @param accounts Distinct accounts that signed in from it.
         * @param failed Failed attempts from it.
         * @param last Time of its latest successful sign-in, if known.
         */
        const add = (ip: string, logins: number, accounts: number, failed: number, last: Date | null) => {
            const place = locate(ip);
            if (!place) {
                unlocated += logins + failed;
                return;
            }
            located += logins + failed;
            const key = `${place.lat.toFixed(2)},${place.lon.toFixed(2)}`;
            const point = points.get(key) ?? {lat: place.lat, lon: place.lon, city: place.city, region: place.region, country: place.country, logins: 0, accounts: 0, failed: 0, addresses: 0, lastLogin: null};
            point.logins += logins;
            // Distinct accounts can't be summed across addresses without double counting; the maximum is a safe floor.
            point.accounts = Math.max(point.accounts, accounts);
            point.failed += failed;
            const ips = seen.get(key) ?? new Set<string>();
            ips.add(ip);
            seen.set(key, ips);
            point.addresses = ips.size;
            if (last && (!point.lastLogin || last.toISOString() > point.lastLogin)) {
                point.lastLogin = last.toISOString();
            }
            points.set(key, point);
        };
        for (const row of good.rows) {
            loginsTotal += row.logins;
            add(row.ip, row.logins, row.accounts, 0, row.last);
        }
        for (const row of bad.rows) {
            failedTotal += row.failed;
            add(row.ip, 0, 0, row.failed, null);
        }

        const countries = new Map<string, {logins: number; failed: number}>();
        for (const point of points.values()) {
            const entry = countries.get(point.country) ?? {logins: 0, failed: 0};
            entry.logins += point.logins;
            entry.failed += point.failed;
            countries.set(point.country, entry);
        }
        res.json({
            available: geoAvailable(),
            days,
            points: [...points.values()].sort((a, b) => b.logins + b.failed - (a.logins + a.failed)),
            countries: [...countries.entries()].map(([country, value]) => ({country, ...value})).sort((a, b) => b.logins + b.failed - (a.logins + a.failed)),
            totals: {logins: loginsTotal, failed: failedTotal, located, unlocated, truncated: good.rowCount === MAX_ADDRESSES || bad.rowCount === MAX_ADDRESSES},
        });
    }));

    return router;
}
