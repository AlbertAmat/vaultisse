import {format} from "util";
import express, {Express, Request} from "express"; // Express framework for building APIs
import bodyParser from "body-parser"; // Middleware to parse incoming request bodies
import http, {Server} from "http"; // Node HTTP module to create server
import pg from 'pg'; // PostgreSQL client
import {routes} from "./routes/Routes"; // Import all application routes
import {Logger} from "./utils/Logger"; // Custom logger utility
import AuthRoute from "./routes/auth/AuthRoute"; // Auth-related routes
import OpdsRoute from "./routes/OpdsRoute"; // Token-authenticated OPDS feed
import cors from "cors"; // Cross-Origin Resource Sharing middleware
import cookieParser from "cookie-parser"; // Middleware to parse cookies
import jwt from "jsonwebtoken"; // JSON Web Token library for authentication
import dotenv from "dotenv"; // Load environment variables from .env
import bcrypt from "bcrypt"; // Library for password hashing
import helmet from "helmet"; // Middleware to set secure HTTP headers
import rateLimit from "express-rate-limit";
import path from "path"; // Middleware to limit repeated requests
import {blockWritesInDemo} from "./middlewares/DemoModeMiddleware"; // Rejects writes when DEMO_MODE=true
import {logFailedRequests} from "./middlewares/RequestLogMiddleware"; // Logs every 4xx/5xx response (and all requests with LOG_ACCESS=true)
import {requestContext} from "./middlewares/RequestContextMiddleware"; // Request id + client context for every log record
import {setEventLogger} from "./utils/EventLog"; // Structured security/audit events for a SIEM
import {BookMetadataRepository} from "./repositories/BookMetadataRepository";
import "./types/express"; // Request.sessionId/sessionKey ambient augmentation - imported for its side effect, see that file's comment
import {runMigrations} from "./migrate";
import {MailService} from "./services/MailService";
import {InactivityConfig, InactivityService} from "./services/InactivityService";
import {ASSETS_DIR} from "./utils/Paths";
import {AdminConfig, readAdminConfig} from "./admin/AdminConfig";
import {SettingsService} from "./admin/services/SettingsService";
import {SettingsCrypto} from "./admin/services/SettingsCrypto";
import {SecurityEventService} from "./admin/services/SecurityEventService";
import {TrafficMonitor} from "./admin/services/TrafficMonitor";
import {BlockedIpService} from "./admin/services/BlockedIpService";
import {AdminApp} from "./admin/AdminApp";
import {formatConfigTable} from "./admin/services/ConfigReport";
import {AdminAuditService} from "./admin/services/AdminAuditService";
import {AutoBlocker} from "./admin/services/AutoBlocker";
import {NoticeService} from "./admin/services/NoticeService";
import {AdminNotifier} from "./admin/services/AdminNotifier";
import {WebhookService} from "./admin/services/WebhookService";
import {JobService} from "./admin/services/JobService";
import {SystemInfoService} from "./admin/services/SystemInfoService";
import {UpdateChecker} from "./admin/services/UpdateChecker";
import {MailLogRepository} from "./admin/repositories/MailLogRepository";
import {SettingsRepository} from "./admin/repositories/SettingsRepository";
import {OidcRepository} from "./repositories/OidcRepository";
import {rateLimited} from "./middlewares/RateLimitHandler";

/** Present only when every required OIDC env var is set. See isOidcEnabled(). */
export interface OidcConfig {
    /** OIDC issuer (discovery) URL, e.g. `https://sso.example.com/realms/main` (OIDC_ISSUER). */
    issuer: string;
    /** Client id registered for Vaultisse at the identity provider (OIDC_CLIENT_ID). */
    clientId: string;
    /** Client secret paired with {@link clientId}; never sent to the browser (OIDC_CLIENT_SECRET). */
    clientSecret: string;
    /** Absolute callback URL the provider redirects back to after sign-in (OIDC_REDIRECT_URI). */
    redirectUri: string;
    /** Space-separated scopes requested from the provider (OIDC_SCOPES, e.g. `openid profile email`). */
    scopes: string;
    /** Text of the SSO button on the login page (OIDC_BUTTON_LABEL). */
    buttonLabel: string;
    /** Name of the ID-token/userinfo claim that lists the user's groups (OIDC_GROUPS_CLAIM, default `groups`). */
    groupsClaim: string;
    /** Whether a newly created SSO user gets a personal vault on first login (OIDC_PERSONAL_VAULT, default true). */
    personalVault: boolean;
}

/**
 * Central application service (a singleton exported as `appService`): owns the database pool, the
 * loaded environment configuration, the JWT secret and every long-lived collaborator (settings,
 * mail, notices, security monitoring, admin portal helpers) and builds the Express application,
 * wiring middlewares and routes together.
 *
 * Everything that must exist exactly once per process lives here, so the rest of the code asks
 * `appService` for it instead of creating its own copy.
 */
export class AppService {
    /**
     * Prefix for all API routes
     * @private
     */
    private static ROUTE_PREFIX = "/api/rest";

    /**
     * Express application instance
     * @private
     */
    private readonly m_app: Express;

    /**
     * Port on which the server runs
     * @private
     */
    private readonly m_port: number;

    /**
     * HTTP server instance
     * @private
     */
    private m_server: Server<any, any> | null;

    /**
     * PostgreSQL connection pool
     * @private
     */
    private readonly m_databasePool: pg.Pool;

    /**
     * Custom logger instance
     * @private
     */
    private readonly m_logger: Logger;

    /**
     * Outgoing mail; disabled when no SMTP server is configured
     * @private
     */
    private readonly m_mailService: MailService;

    /**
     * Inactive-account deletion settings, or null when off
     * @private
     */
    private m_inactivityConfig: InactivityConfig | null = null;

    /**
     * Secret key for JWT
     * @private
     */
    private readonly m_jwtSecret: string;

    /**
     * Session expiration time in seconds
     * @private
     */
    private readonly m_sessionTime: number;

    /**
     * Absolute session lifetime in milliseconds, counted from
     * `user_sessions.created_date` - configurable via MAX_SESSION_AGE_DAYS.
     * Without this, a session that's used at least once every SESSION_TIME
     * window (see AuthMiddleware's silent-reissue-near-expiry logic) never
     * actually expires (security audit #11). Defaults to 30 days when unset
     * or not a valid positive number.
     * @private
     */
    private readonly m_maxSessionAgeMs: number;

    /**
     * Flag to allow development authentication
     * @private
     */
    private readonly m_allowDevAuth: boolean;

    /**
     * Whether GET/POST /register are reachable. Defaults to true - set
     * REGISTRATION_ENABLED=false once the operator's own accounts exist to
     * stop further public sign-ups (issue #36).
     * @private
     */
    private m_registrationEnabled = true;

    /**
     * The google books PI key, if not present, it will use open library
     * @private
     */
    private m_googleApiKey: string | undefined;

    /**
     * LibraryThing devkey, used as a third cover-lookup fallback (after
     * Google Books and Open Library) when both of those have no cover for
     * an ISBN. Optional - covers.librarything.com requires one, unlike the
     * other two providers, so this fallback is simply skipped when unset.
     * @private
     */
    private m_libraryThingApiKey: string | undefined;

    /**
     * Max size (in MB) accepted for a library import CSV (see ImportRoute.ts),
     * configurable via MAX_IMPORT_FILE_SIZE_MB. Defaults to 10MB when unset
     * or not a valid positive number.
     * @private
     */
    private m_maxImportFileSizeMb = 10;

    /**
     * OIDC client config, or null when the required env vars are unset.
     * Presence alone does not mean SSO is offered - see isOidcEnabled().
     * @private
     */
    private m_oidcConfig: OidcConfig | null = null;

    /**
     * Extra origins appended to the CSP `img-src` directive, configured via
     * the comma-separated CSP_EXTRA_IMG_SRC env var. Lets an operator allow
     * a custom cover-image host (e.g. a self-hosted metadata source) without
     * needing a new release. Empty when unset.
     * @private
     */
    private readonly m_cspExtraImgSrc: string[];

    /**
     * When true (ALLOW_HTTP=true), drops the CSP `upgrade-insecure-requests`
     * directive that helmet's useDefaults otherwise adds. That directive
     * makes browsers rewrite same-origin http:// navigation/sub-resource
     * requests to https://, which breaks a plain-HTTP deployment (LAN IP,
     * no reverse proxy/TLS in front) - see GitHub issue #34. Leave false
     * whenever the app is actually served over TLS.
     * @private
     */
    private readonly m_allowHttp: boolean;

    /** True when FRONT_END_URL wasn't set and defaulted to localhost; warned about at start. */
    private m_frontEndUrlDefaulted = false;

    /** See getInstanceUuid(). */
    private m_instanceUuid = "";

    /** Max size (in MB) accepted for an ebook file upload; see MAX_EBOOK_FILE_SIZE_MB. */
    private m_maxEbookFileSizeMb = 10;

    /** REGISTRATION_REQUIRES_APPROVAL: new accounts start disabled until an admin approves them. */
    private m_requiresApproval = false;

    /** SSO_ONLY as configured; only effective while OIDC is enabled, see isSsoOnly(). */
    private m_ssoOnlyRequested = false;

    /** Bootstrap config of the optional admin portal (ADMIN_ENABLED, ADMIN_PORT, ...). */
    private readonly m_adminConfig: AdminConfig;

    /** Settings edited from the admin portal, merged over the env vars. Inert while the portal is off. */
    private m_settings!: SettingsService;

    /** Security event recording, request statistics and IP blocklist of the admin portal. */
    private m_securityEvents!: SecurityEventService;
    /**
     * Counts requests per client and per path in memory; feeds the traffic statistics of the admin
     * portal and the auto-blocker.
     */
    private readonly m_traffic = new TrafficMonitor();
    /**
     * Persistent IP blocklist; its middleware turns blocked addresses away before any route runs.
     */
    private m_blockedIps!: BlockedIpService;

    /** Blocks addresses that keep failing to sign in (admin portal, off by default). */
    private m_autoBlocker!: AutoBlocker;
    /**
     * Writes the audit trail of what admins do in the admin portal.
     */
    private m_adminAudit!: AdminAuditService;

    /** Announcement banners and maintenance mode shown to every user. */
    private m_notices!: NoticeService;

    /** Admin notification emails and the health checks behind them. */
    private m_notifier!: AdminNotifier;
    /**
     * Delivers signed event notifications to the webhook endpoints configured in the admin portal.
     */
    private m_webhooks!: WebhookService;
    /**
     * Registry of the background jobs (health checks, retention, deletions, ...) with their
     * schedule and last run result.
     */
    private m_jobs!: JobService;
    /**
     * Gathers read-only runtime information (versions, uptime, memory, database size) for the admin
     * "System" page.
     */
    private m_systemInfo!: SystemInfoService;
    /**
     * Looks up the latest published release so the admin portal can announce that a new version is
     * available.
     */
    private m_updateChecker!: UpdateChecker;

    /** The admin portal's own HTTP listener; null while the portal is off or not yet started. */
    private m_adminApp: AdminApp | null = null;

    /**
     * Application constructor
     * Initializes environment variables, database, middleware, and logging
     */
    public constructor() {
        dotenv.config(); // Load environment variables from .env

        // Sensible defaults for the settings that used to turn into NaN or the text "undefined" when
        // missing, so the minimum a deployer has to configure is small (see docs/ADMIN.md).
        const portText = (process.env.API_PORT ?? "").trim();
        if (portText === "") {
            process.env.API_PORT = "3000";
        }
        if (!(process.env.SESSION_TIME ?? "").trim()) {
            process.env.SESSION_TIME = String(60 * 60 * 1000);
        }
        if (!(process.env.LOGGER_PATH ?? "").trim()) {
            process.env.LOGGER_PATH = "./logs";
        }
        const frontEndUrlGiven = (process.env.FRONT_END_URL ?? "").trim() !== "";
        if (!frontEndUrlGiven) {
            process.env.FRONT_END_URL = `http://localhost:${process.env.API_PORT}`;
        }
        this.m_frontEndUrlDefaulted = !frontEndUrlGiven;

        const frontEndUrl = String(process.env.FRONT_END_URL);

        this.m_port = Number(process.env.API_PORT); // API port

        this.m_app = express(); // Initialize Express app

        // Only trust X-Forwarded-* headers when this instance is actually
        // sitting behind a reverse proxy/tunnel (Cloudflare Tunnel, Nginx,
        // Caddy, ...). Enabling this without a real proxy in front lets any
        // client spoof its IP and bypass the rate limiters below.
        if (process.env.TRUST_PROXY === "true") {
            this.m_app.set("trust proxy", 1);
        }

        this.m_adminConfig = readAdminConfig(process.env);

        // First of all: gives the request an id (X-Request-Id) that every log record written while serving it carries.
        this.m_app.use(requestContext());

        // Admin portal only: count requests for the security page and refuse blocked addresses.
        // Registered first so a blocked address costs as little as possible. Both are thin wrappers
        // because the services behind them are created below, once the pool and logger exist.
        this.m_app.use((req, res, next) => this.m_traffic.middleware(req, res, next));
        this.m_app.use((req, res, next) => this.m_blockedIps.middleware(req, res, next));

        // ===========================================
        // BODY PARSER
        // ===========================================
        const maxJsonBodyParserSize = process.env.MAX_JSON_BODY_PARSE?.trim() || "300kb";
        const maxUrlEncodedBodyParserSize = process.env.MAX_URLENCODED_BODY_PARSE?.trim() || "100kb";

        this.m_app.use(bodyParser.json({ limit: maxJsonBodyParserSize }));
        this.m_app.use(
            bodyParser.urlencoded({
                extended: true,
                limit: maxUrlEncodedBodyParserSize,
            })
        );

        this.m_app.use(cookieParser()); // Parse cookies

        // Log every error response (4xx/5xx) to the server log. Registered before
        // the demo-mode block and the routes so it sees their responses too.
        this.m_app.use(logFailedRequests);

        // Maintenance mode (admin portal): read-only for everyone while it is on. A thin wrapper because
        // the service is created below, once the pool and logger exist.
        this.m_app.use((req, res, next) => this.m_notices.blockWrites(req, res, next));

        // Reject state-changing requests when DEMO_MODE=true - must run
        // before routes are mounted so it covers AuthRoute (at "/") too.
        this.m_app.use(blockWritesInDemo);

        // use static from compiled app in /assets/app
        this.m_app.use(express.static(path.join(ASSETS_DIR, "app")));

        this.m_cspExtraImgSrc = AppService.__readCspExtraImgSrc();

        this.m_allowHttp = process.env.ALLOW_HTTP === "true";

        // Secure HTTP headers
        this.m_app.use(helmet({
            contentSecurityPolicy: {
                useDefaults: true,
                directives: {
                    defaultSrc: ["'self'"],
                    scriptSrc: ["'self'", frontEndUrl, "'unsafe-inline'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    frameSrc: ["'self'", "data:", "blob:"],
                    // Book covers are either our own uploads (data: URIs) or fetched
                    // from these ISBN metadata providers - kept in sync with the
                    // isAllowedImageUrl() allowlist in BooksRoute.ts. archive.org and
                    // *.archive.org are included because covers.openlibrary.org often
                    // redirects there instead of serving the image itself (#32).
                    // CSP_EXTRA_IMG_SRC lets an operator allow further hosts without
                    // needing a new release.
                    imgSrc: ["'self'", "data:", "https://books.google.com", "http://books.google.com", "https://covers.openlibrary.org", "https://archive.org", "https://*.archive.org", "https://covers.librarything.com", ...this.m_cspExtraImgSrc],
                    "script-src-attr": ["'unsafe-inline'"],
                    "script-src-elem": ["'unsafe-inline'", "'self'", frontEndUrl, "'unsafe-inline'"],
                    // useDefaults adds this directive, which tells the browser to
                    // rewrite same-origin http:// requests to https:// - breaks
                    // plain-HTTP deployments (LAN IP, no reverse proxy/TLS in
                    // front). Setting it to null removes that default (#34).
                    ...(this.m_allowHttp ? {upgradeInsecureRequests: null} : {}),
                },
            },
        }));

        // Rate limiting to prevent brute force attacks / DDoS
        const limiter = rateLimit({
            windowMs: 10 * 60 * 1000, // 10 minutes
            max: 500, // max 300 requests per IP in the window
            handler: rateLimited("global"),
        });
        this.m_app.use(limiter);

        // CORS configuration to allow requests from frontend
        this.m_app.use(cors({
            origin: frontEndUrl,
            credentials: true,
        }));

        let connectionString = AppService.getConnectionString();
        if (!connectionString) {
            throw new Error("Either use: 'DB_HOST'/'DB_NAME' for socket connection, or use 'DB_HOST'/'DB_PORT'/'DB_NAME'/'DB_USER'/'DB_PASSWORD' for TCP connection.");
        }

        // Initialize PostgreSQL connection pool
        this.m_databasePool = new pg.Pool({
            connectionString,
            max: 20, // max connections
            idleTimeoutMillis: 30000, // idle timeout
            connectionTimeoutMillis: 2000, // connection timeout
        });

        // JWT secret and session configuration
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET environment variable is required");
        }
        this.m_jwtSecret    = process.env.JWT_SECRET;
        this.m_sessionTime  = Number(process.env.SESSION_TIME);

        const parsedMaxSessionAgeDays = Number(process.env.MAX_SESSION_AGE_DAYS);
        const maxSessionAgeDays = Number.isFinite(parsedMaxSessionAgeDays) && parsedMaxSessionAgeDays > 0
            ? parsedMaxSessionAgeDays
            : 30;
        this.m_maxSessionAgeMs = maxSessionAgeDays * 24 * 60 * 60 * 1000;

        this.m_allowDevAuth = process.env.ALLOW_DEV_AUTH == "true";

        this.m_server       = null;

        // Initialize logger
        this.m_logger       = new Logger(String(process.env.LOGGER_PATH));
        setEventLogger(this.m_logger);

        this.m_mailService  = new MailService(null, this.m_logger);

        // Portal-managed settings sit on top of the env vars (and only exist while the portal is enabled).
        const settingsSecret = process.env.SETTINGS_ENCRYPTION_KEY?.trim() || this.m_jwtSecret;
        this.m_settings = new SettingsService(this.m_databasePool, new SettingsCrypto(settingsSecret), this.m_logger, this.m_adminConfig.enabled);
        this.m_securityEvents = new SecurityEventService(this.m_databasePool, this.m_logger, this.m_adminConfig.enabled);
        this.m_blockedIps = new BlockedIpService(this.m_databasePool, this.m_logger, this.m_securityEvents, this.m_adminConfig.enabled);

        this.m_adminAudit = new AdminAuditService(this.m_databasePool);
        this.m_autoBlocker = new AutoBlocker(this.m_databasePool, this.m_logger, this.m_adminConfig.enabled);
        this.m_securityEvents.setObserver((type, ip, detail) => this.m_autoBlocker.observe(type, ip, detail));
        this.m_notices = new NoticeService(this.m_databasePool, this.m_logger, this.m_adminConfig.enabled);
        this.m_notifier = new AdminNotifier(this.m_databasePool, this.m_logger, this.m_adminConfig.enabled);
        this.m_jobs = new JobService(this.m_databasePool, this.m_logger, this.m_adminConfig.enabled);
        this.m_webhooks = new WebhookService(this.m_databasePool, this.m_logger, this.m_adminConfig.enabled, settingsSecret);
        this.m_systemInfo = new SystemInfoService(this.m_databasePool, () => this.m_notifier.databaseSizeLimitMb());
        this.m_updateChecker = new UpdateChecker(
            () => process.env.APP_VERSION || "dev",
            () => this.m_adminConfig.enabled && (this.m_settings.get("ADMIN_UPDATE_CHECK") ?? "true") !== "false"
        );

        // The admin portal's log of sent mail (recipient, subject, outcome; never the body).
        if (this.m_adminConfig.enabled) {
            const mailLog = new MailLogRepository(this.m_databasePool);
            this.m_mailService.setRecorder((entry) => {
                mailLog.add(entry.to, entry.subject, entry.error)
                    .catch((error) => this.m_logger.error(`Recording sent mail failed: ${error instanceof Error ? error.message : String(error)}`));
            });
        }

        // Everything derived from env vars / portal settings; throws on an invalid configuration.
        this.__applyEnv(process.env);

        // Route console.error (used by the controllers' catch blocks, stack traces
        // included) into the log file too; it used to reach stderr only.
        console.error = (...args: unknown[]) => this.m_logger.error(format(...args));
    }

    /**
     * Initialize the API server: brings the database schema up to date (see
     * server/src/migrate/index.ts and GitHub issue #26), then loads routes
     * and starts listening. Exits the process if migrations fail, rather
     * than serving requests against a schema the app doesn't expect.
     */
    public async init() {
        AppService.__printBanner();
        const bootTime = new Date();

        try {
            await runMigrations(this.m_databasePool, this.m_logger);
        } catch (e) {
            const message = e instanceof Error ? e.message : String(e);
            this.m_logger.errorSync(`Database migration failed, exiting: ${message}`);
            process.exit(1);
        }

        this.m_instanceUuid = await new SettingsRepository(this.m_databasePool).ensureInstanceUuid();

        if (this.m_adminConfig.enabled) {
            // Portal-managed settings take effect from here on. A bad stored value must not stop the
            // server from starting - it keeps the env-var configuration and says so in the log.
            try {
                await this.m_settings.load();
                this.__applyEnv(this.m_settings.effectiveEnv());
            } catch (e) {
                this.m_logger.error(`Applying the admin portal settings failed, using the env vars: ${e instanceof Error ? e.message : String(e)}`);
            }
            this.__printConfiguration();
            await this.m_blockedIps.start();
            await this.m_notices.start();
            this.m_securityEvents.start();
            this.m_notifier.start(bootTime);
        }

        const server = http.createServer(this.m_app);

        // Load all routes into Express
        this.__loadRoutes();

        // Start listening on the configured port
        server.listen(this.m_port, () => {
            console.log(`API started at http://localhost:${this.m_port}. Date: [${new Date().toString()}]`);
        });

        this.m_server = server;

        this.__scheduleInactivityCleanup(server);

        if (this.m_adminConfig.enabled) {
            this.m_adminApp = new AdminApp(this.m_adminConfig, this.m_databasePool, this.m_logger);
            await this.m_adminApp.start();
        }

        // Log server start
        this.m_logger.info(`Server running on port ${this.m_port};`)
    }

    /** Get Express application instance */
    public getApp(): Express {
        return this.m_app;
    }

    /** Get server port */
    public getPort(): number {
        return this.m_port;
    }

    /** Get HTTP server instance */
    public getServer(): Server<any, any> | null {
        return this.m_server;
    }

    /** Outgoing mail service - check isEnabled() before relying on it. */
    public getMailService(): MailService {
        return this.m_mailService;
    }

    /** Get JWT secret */
    public getJwtSecret(): string {
        return this.m_jwtSecret;
    }

    /** Optional Google Books API key. Empty / unset means ISBN lookup skips Google. */
    public getGoogleApiKey(): string | undefined {
        return this.m_googleApiKey;
    }

    /** Get the configured LibraryThing devkey (undefined skips this third cover-lookup fallback, see BooksRoute.ts). */
    public getLibraryThingApiKey(): string | undefined {
        return this.m_libraryThingApiKey;
    }

    /** Max size (in MB) accepted for a library import CSV, see ImportRoute.ts and GET /app/policy. */
    public getMaxImportFileSizeMb(): number {
        return this.m_maxImportFileSizeMb;
    }

    /** Get session expiration time */
    public getSessionTime(): number {
        return this.m_sessionTime;
    }

    /** Absolute session lifetime in milliseconds, counted from `user_sessions.created_date` - see AuthMiddleware.ts. */
    public getMaxSessionAgeMs(): number {
        return this.m_maxSessionAgeMs;
    }

    /** Get database connection pool */
    public getDatabasePool(): pg.Pool {
        return this.m_databasePool;
    }

    /** Max size (in MB) accepted for an ebook file upload, see MAX_EBOOK_FILE_SIZE_MB. */
    public getMaxEbookFileSizeMb(): number {
        return this.m_maxEbookFileSizeMb;
    }

    /** Whether a new account must be approved by an admin before it can log in (REGISTRATION_REQUIRES_APPROVAL). */
    public requiresRegistrationApproval(): boolean {
        return this.m_requiresApproval;
    }

    /** This installation's permanent random id (`INSTANCE_UUID` in `app_settings`), set once the database is ready. */
    public getInstanceUuid(): string {
        return this.m_instanceUuid;
    }

    /** The admin audit trail (for system-made entries such as automatic blocks). */
    public getAdminAudit(): AdminAuditService {
        return this.m_adminAudit;
    }

    /** The automatic IP blocker. */
    public getAutoBlocker(): AutoBlocker {
        return this.m_autoBlocker;
    }

    /** Announcements and maintenance mode. */
    public getNotices(): NoticeService {
        return this.m_notices;
    }

    /** Records and runs the background jobs (a no-op while the portal is off). */
    public getJobs(): JobService {
        return this.m_jobs;
    }

    /** Sends the portal's events to Slack, Discord, Telegram or a URL (a no-op while the portal is off). */
    public getWebhooks(): WebhookService {
        return this.m_webhooks;
    }

    /** Sends the notification emails to admins (a no-op while the portal is off). */
    public getNotifier(): AdminNotifier {
        return this.m_notifier;
    }

    /** Database and runtime facts for the System page. */
    public getSystemInfo(): SystemInfoService {
        return this.m_systemInfo;
    }

    /** "Is there a newer version" lookup. */
    public getUpdateChecker(): UpdateChecker {
        return this.m_updateChecker;
    }

    /** Bootstrap config of the optional admin portal. */
    public getAdminConfig(): AdminConfig {
        return this.m_adminConfig;
    }

    /** Whether the optional admin portal is on (ADMIN_ENABLED=true). */
    public isAdminEnabled(): boolean {
        return this.m_adminConfig.enabled;
    }

    /** Settings edited from the admin portal. */
    public getSettings(): SettingsService {
        return this.m_settings;
    }

    /** Records security events for the admin portal (a no-op while it is off). */
    public getSecurityEvents(): SecurityEventService {
        return this.m_securityEvents;
    }

    /** Live request statistics for the admin portal. */
    public getTrafficMonitor(): TrafficMonitor {
        return this.m_traffic;
    }

    /** The IP blocklist managed from the admin portal. */
    public getBlockedIps(): BlockedIpService {
        return this.m_blockedIps;
    }

    /** The admin portal's Express app, or null while it is off or not started (used by the tests). */
    public getAdminApp(): Express | null {
        return this.m_adminApp?.getApp() ?? null;
    }

    /** The admin portal's HTTP server, or null while it is off or not started. */
    public getAdminServer(): Server<any, any> | null {
        return this.m_adminApp?.getServer() ?? null;
    }

    /** Stops the admin portal's background work and listener (used on shutdown and by the tests). */
    public async stopAdmin(): Promise<void> {
        this.m_blockedIps.stop();
        this.m_notices.stop();
        this.m_notifier.stop();
        await this.m_securityEvents.stop();
        await this.m_adminApp?.stop();
        this.m_adminApp = null;
    }

    /**
     * Re-reads the portal settings from the database and applies them, so a change takes effect
     * without restarting the server.
     * @throws Error when the resulting configuration is invalid (the previous one stays in place).
     */
    public async applyPortalSettings(): Promise<void> {
        await this.m_settings.load();
        this.__applyEnv(this.m_settings.effectiveEnv());
    }

    /**
     * Checks that a configuration is acceptable before it is saved: what the env readers reject at start-up
     * (half-configured SMTP, a notice period longer than the inactivity period) is rejected here too, and
     * a partly filled-in SSO setup is reported instead of silently leaving SSO off.
     * @param env The configuration to check.
     * @param touchedKeys The settings being changed.
     * @throws Error with a message fit for the admin.
     */
    public static validateEnv(env: NodeJS.ProcessEnv, touchedKeys: string[] = []): void {
        const mail = MailService.readConfig(env);
        InactivityService.readConfig(env, mail !== null);
        if (touchedKeys.some((key) => key === "ADMIN_PASSWORD_MAX_AGE_DAYS" || key === "ADMIN_PASSWORD_WARN_DAYS")) {
            const max = Number(env.ADMIN_PASSWORD_MAX_AGE_DAYS ?? 60);
            const warn = Number(env.ADMIN_PASSWORD_WARN_DAYS ?? 5);
            if (max > 0 && max < 7) {
                throw new Error("A password lifetime under 7 days isn't practical: choose 0 (never) or at least 7.");
            }
            if (max > 0 && warn >= max) {
                throw new Error("The reminder period must be shorter than the password lifetime.");
            }
        }
        if (touchedKeys.includes("RETENTION_AUDIT_DAYS")) {
            const days = Number(env.RETENTION_AUDIT_DAYS);
            if (env.RETENTION_AUDIT_DAYS !== undefined && env.RETENTION_AUDIT_DAYS !== "" && days !== 0 && !(Number.isInteger(days) && days >= 90)) {
                throw new Error("The audit trail is kept forever (0) or for at least 90 days: it is the evidence of what admins did.");
            }
        }
        if (touchedKeys.some((key) => key.startsWith("OIDC_") || key === "SSO_ONLY")) {
            const required = ["OIDC_ISSUER", "OIDC_CLIENT_ID", "OIDC_CLIENT_SECRET", "OIDC_REDIRECT_URI"];
            const filled = required.filter((key) => (env[key] ?? "").trim() !== "");
            if (filled.length > 0 && filled.length < required.length) {
                throw new Error("Single sign-on needs the issuer, client id, client secret and redirect URI all together (or none of them).");
            }
            if (env.SSO_ONLY === "true" && filled.length === 0) {
                throw new Error("\"SSO only\" needs single sign-on to be configured first.");
            }
        }
    }

    /**
     * Derives every setting that can come from the portal out of an env-shaped object and makes it the
     * live configuration. All-or-nothing: a throwing reader leaves the previous configuration untouched.
     * @param env `process.env`, or `process.env` with the portal overrides on top.
     * @private
     */
    private __applyEnv(env: NodeJS.ProcessEnv): void {
        const mailConfig = MailService.readConfig(env);
        const inactivityConfig = InactivityService.readConfig(env, mailConfig !== null);

        this.m_logger.configure(env);
        this.m_mailService.reconfigure(mailConfig);
        this.m_inactivityConfig = inactivityConfig;
        this.m_registrationEnabled = env.REGISTRATION_ENABLED !== "false";
        this.m_requiresApproval = env.REGISTRATION_REQUIRES_APPROVAL === "true";
        this.m_ssoOnlyRequested = env.SSO_ONLY === "true";
        this.m_googleApiKey = BookMetadataRepository.normalizeGoogleApiKey(env.GOOGLE_BOOKS_API_KEY);
        this.m_libraryThingApiKey = env.LIBRARYTHING_API_KEY || undefined;
        this.m_maxImportFileSizeMb = AppService.__positiveNumber(env.MAX_IMPORT_FILE_SIZE_MB, 10);
        this.m_maxEbookFileSizeMb = AppService.__positiveNumber(env.MAX_EBOOK_FILE_SIZE_MB, 10);
        this.m_oidcConfig = AppService.__readOidcConfig(env);
        OidcRepository.resetOidcClientCache();
    }

    /**
     * @param raw Raw env value.
     * @param fallback Used when `raw` isn't a positive number.
     * @private
     */
    private static __positiveNumber(raw: string | undefined, fallback: number): number {
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
    }

    /**
     * Read OIDC client config from env vars. Returns null when any of the
     * required vars is unset - see OidcConfig / isOidcEnabled().
     * @private
     */
    private static __readOidcConfig(env: NodeJS.ProcessEnv): OidcConfig | null {
        const issuer = (env.OIDC_ISSUER ?? "").trim();
        const clientId = (env.OIDC_CLIENT_ID ?? "").trim();
        const clientSecret = (env.OIDC_CLIENT_SECRET ?? "").trim();
        const redirectUri = (env.OIDC_REDIRECT_URI ?? "").trim();
        if (!issuer || !clientId || !clientSecret || !redirectUri) {
            return null;
        }

        const scopes = (env.OIDC_SCOPES ?? "").trim() || "openid profile email";
        const buttonLabel = (env.OIDC_BUTTON_LABEL ?? "").trim() || "Sign in with SSO";

        return {issuer, clientId, clientSecret, redirectUri, scopes, buttonLabel, groupsClaim: (env.OIDC_GROUPS_CLAIM ?? "").trim() || "groups", personalVault: (env.OIDC_PERSONAL_VAULT ?? "").trim().toLowerCase() !== "false"};
    }

    /**
     * Parse CSP_EXTRA_IMG_SRC into the extra `img-src` origins it lists, so
     * an operator can allow a custom cover-image host without a new release.
     * Comma-separated, e.g. "https://example.com,https://*.example.org".
     * Returns an empty array when unset.
     * @private
     */
    private static __readCspExtraImgSrc(): string[] {
        return (process.env.CSP_EXTRA_IMG_SRC ?? "")
            .split(",")
            .map((origin) => origin.trim())
            .filter((origin) => origin.length > 0);
    }

    /**
     * Print the startup ASCII banner to the console.
     * @private
     */
    private static __printBanner() {
        const banner = String.raw`
██╗   ██╗ █████╗ ██╗   ██╗██╗  ████████╗██╗███████╗███████╗███████╗
██║   ██║██╔══██╗██║   ██║██║  ╚══██╔══╝██║██╔════╝██╔════╝██╔════╝
██║   ██║███████║██║   ██║██║     ██║   ██║███████╗███████╗█████╗
╚██╗ ██╔╝██╔══██║██║   ██║██║     ██║   ██║╚════██║╚════██║██╔══╝
 ╚████╔╝ ██║  ██║╚██████╔╝███████╗██║   ██║███████║███████║███████╗
  ╚═══╝  ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝   ╚═╝╚══════╝╚══════╝╚══════╝
`;
        console.log(banner);
        console.log("  This project is open source — contributions and issues welcome!");
        console.log("  https://github.com/AlbertAmat/vaultisse");
        console.log("");
    }

    /**
     * Runs the inactive-account cleanup a minute after startup and then daily,
     * when enabled. Never in demo mode, nor with ALLOW_DEV_AUTH (its fake
     * user never logs in, so would look inactive).
     * @private
     */
    private __scheduleInactivityCleanup(server: Server) {
        if (process.env.DEMO_MODE === "true" || this.m_allowDevAuth) {
            return;
        }

        // The settings can change while the server runs (admin portal), so the config is read on every
        // pass rather than once here; with none set a pass does nothing.
        const exec = async (): Promise<string> => {
            const config = this.m_inactivityConfig;
            if (!config) {
                return "Switched off: no inactivity period is set";
            }
            this.m_logger.warn(`Inactive accounts are deleted after ${config.inactivityDays} days (`
                + (config.noticeDays > 0 ? `warned ${config.noticeDays} days ahead).` : "with no warning)."));
            const result = await new InactivityService(this.m_databasePool, config).run();
            return `${result.warned} warned, ${result.deleted} deleted`;
        };
        this.m_jobs.register({
            id: "inactive-accounts", name: "Inactive accounts",
            description: "Warns, then deletes, accounts nobody has used for the period set under Settings > Inactive accounts. Does nothing while no period is set.",
            schedule: "Every day", everyMs: 24 * 60 * 60 * 1000, dangerous: true, run: exec,
        });
        // With the portal on the run is recorded and shown in the console; without it, it just runs.
        const run = () => {
            if (this.m_jobs.isEnabled()) {
                void this.m_jobs.runScheduled("inactive-accounts");
            } else {
                exec().catch((error) => console.error("Inactive-account cleanup failed:", error));
            }
        };
        const first = setTimeout(run, 60 * 1000);
        const daily = setInterval(run, 24 * 60 * 60 * 1000);
        server.on("close", () => {
            clearTimeout(first);
            clearInterval(daily);
        });
    }

    /**
     * Prints, in the container output, which settings come from the environment and which from the admin
     * portal, and which one is applied (the portal wins). Also warns about a missing FRONT_END_URL.
     * @private
     */
    private __printConfiguration(): void {
        console.log(formatConfigTable(this.m_settings.comparison()).join("\n"));
        if (this.m_frontEndUrlDefaulted) {
            this.m_logger.warn(`FRONT_END_URL is not set: using ${process.env.FRONT_END_URL}. Set it to the address your users open (it is used for CORS, security headers and the links in emails).`);
        }
    }

    /**
     * Load application routes
     * @private
     */
    private __loadRoutes() {
        console.log("")
        console.log("Routes:")

        const consoleRoutesArr = ["/"]; // Array to display registered routes

        // Root route for authentication/session handling
        this.m_app.use("/", AuthRoute);

        // OPDS feed for third-party reader apps; authenticated by a secret token in the URL
        this.m_app.use("/opds", OpdsRoute);
        consoleRoutesArr.push("/opds");

        // Register all routes with API prefix
        for (const route in routes) {
            const fullRoute = AppService.ROUTE_PREFIX + route;
            this.m_app.use(fullRoute, routes[route]);
            consoleRoutesArr.push(fullRoute)
        }

        console.table(consoleRoutesArr) // Display routes in console
    }

    /** Get instance of logger */
    public getLogger(): Logger {
        return this.m_logger;
    }

    /** Check if development authentication is allowed */
    public allowDevAuth(): boolean {
        return this.m_allowDevAuth;
    }

    /** Whether GET/POST /register should be served - see REGISTRATION_ENABLED. Always false in SSO-only mode. */
    public isRegistrationEnabled(): boolean {
        return this.m_registrationEnabled && !this.isSsoOnly();
    }

    /**
     * SSO-only mode (SSO_ONLY=true): password registration and password login are off, so the IdP is the single
     * source of truth for who gets in. Ignored (false) unless SSO is actually enabled, so a misconfiguration
     * can't lock everyone out.
     */
    public isSsoOnly(): boolean {
        return this.m_ssoOnlyRequested && this.isOidcEnabled();
    }

    /**
     * SSO is offered only when OIDC is fully configured and this is not a
     * public demo (JIT on a shared demo catalog would create real accounts).
     */
    public isOidcEnabled(): boolean {
        return this.m_oidcConfig !== null && process.env.DEMO_MODE !== "true";
    }

    /** Configured OIDC client, or null when the required env vars are unset. */
    public getOidcConfig(): OidcConfig | null {
        return this.m_oidcConfig;
    }

    /**
     * Get user ID from session cookie
     * @param request Express request
     */
    public getSessionUser(req: Request) {
        const token = req.cookies.token;
        if (!token) {
            throw Error("No session")
        }

        let decoded;
        try {
            decoded = jwt.verify(token, this.getJwtSecret(), {
                algorithms: ["HS256"],
                audience: "vaultisse",
                issuer: "vaultisse.com"
            }) as { user_id: number; exp: number };
        } catch (err) {
            throw new Error("Error while getting session user");
        }

        return decoded.user_id;
    }

    /**
     * Get the caller's active vault id (issue #7, multi-user vault sharing),
     * as attached to `req` by `requireAuth`/`requireAuthPage`
     * (server/src/middlewares/AuthMiddleware.ts) from the session user's
     * `users.last_used_vault_id`. Every catalog resource (books, categories,
     * authors, locations, customers, loans, dashboard) is scoped to this,
     * not to the user directly.
     *
     * Unlike `getSessionUser`, this doesn't re-verify the JWT itself - it
     * trusts `req.vaultId`, which only a route behind `requireAuth`/
     * `requireAuthPage` ever has set. Every controller that calls this is
     * mounted behind one of those.
     *
     * @param req Express request.
     * @throws Error if the caller has no active vault (shouldn't happen -
     *   registration/OIDC JIT-create always provisions one - but a route
     *   mounted without requireAuth, or a user predating that guarantee in
     *   test setup, could hit this).
     */
    public getSessionVault(req: Request): number {
        if (req.vaultId === undefined) {
            throw new Error("No active vault for this session");
        }
        return req.vaultId;
    }

    /**
     * Create a signed JWT session token. tokenVersion must match the user's
     * current users.token_version at verification time (see requireAuth) -
     * bumping the DB column invalidates every previously issued token for
     * that user, e.g. on password change. sessionKey identifies the
     * specific `user_sessions` row this token belongs to (its `session_key`
     * column, see repositories/UserSessionRepository.ts) - carried as the `sid` claim so
     * requireAuth can look up that one session (device/IP, revocation)
     * instead of just the account as a whole.
     * @param userId
     * @param tokenVersion
     * @param sessionKey
     */
    public createSessionToken(userId: number, tokenVersion: number, sessionKey: string): string {
        return jwt.sign(
            {user_id: userId, token_version: tokenVersion, sid: sessionKey},
            this.getJwtSecret(),
            {
                expiresIn: Math.floor(this.getSessionTime() / 1000),
                audience: "vaultisse",
                issuer: "vaultisse.com"
            }
        );
    }

    /**
     * Create a short-lived pending-2FA token: proves the caller already
     * passed the password check for `userId`, but is NOT a session token -
     * it carries no `token_version` claim and uses a distinct `audience`,
     * so even if it ended up in the `token` cookie by mistake, requireAuth
     * (which checks for audience "vaultisse") would reject it. Kept in a
     * separate `pending_2fa_token` cookie, never `token` (see AuthRoute.ts).
     * @param userId
     */
    public createPending2faToken(userId: number): string {
        return jwt.sign(
            {user_id: userId},
            this.getJwtSecret(),
            {
                expiresIn: 5 * 60, // 5 minutes - just long enough to type a code
                audience: "vaultisse-2fa-pending",
                issuer: "vaultisse.com"
            }
        );
    }

    /**
     * Verifies a pending-2FA token (see `createPending2faToken`).
     * @param token
     * @returns The user id it was issued for, or `null` if missing/invalid/expired.
     */
    public verifyPending2faToken(token: string | undefined): number | null {
        if (!token) {
            return null;
        }

        try {
            const decoded = jwt.verify(token, this.getJwtSecret(), {
                algorithms: ["HS256"],
                audience: "vaultisse-2fa-pending",
                issuer: "vaultisse.com"
            }) as { user_id: number };
            return decoded.user_id;
        } catch {
            return null;
        }
    }

    /**
     * Hash a plain text password
     * @param plainPassword User's password
     */
    public hashPassword(plainPassword: string): Promise<string> {
        const saltRounds = 12; // good balance between security and speed
        return bcrypt.hash(plainPassword, saltRounds);
    }

    /**
     * Compare a plain text password with a hashed password
     * @param plainPassword Plain text password
     * @param hashedPassword Hashed password from DB
     */
    public async comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(plainPassword, hashedPassword);
    }

    /**
     * Build the PostgreSQL connection string from env vars. Supports either
     * a Unix socket connection (`DB_HOST`/`DB_NAME`) or a TCP connection
     * (`DB_HOST`/`DB_PORT`/`DB_NAME`/`DB_USER`/`DB_PASSWORD`) - checked in
     * that order because the socket form can be satisfied by a subset of
     * the vars the TCP form also uses. Exposed as `public static` (rather
     * than `private`) so the test suite's global setup (globalSetup.js) can
     * build the same connection string the app itself uses.
     * @returns The connection string, or `undefined` when the required env vars are missing.
     */
    public static getConnectionString(): string | undefined {
        let connectionString;

        const host = process.env.DB_HOST;
        const port = process.env.DB_PORT;
        const name = process.env.DB_NAME;
        const user = process.env.DB_USER;
        const pass = process.env.DB_PASSWORD;
        // this first because the postgresql string can also contain host and name
        if (host && name) {
            // socket:<host>?db=<name>
            connectionString = `socket:${host}?db=${name}`;
        }
        if (user && pass && host && port && name) {
            // postgres://<user>:<password>@<host>:<port>/<name>
            connectionString = `postgres://${user}:${pass}@${host}:${port}/${name}`;
        }
        return connectionString;
    }
}

// Export singleton instance of AppService
export const appService = new AppService();