/**
 * Tells the Vaultisse project that an installation exists, so the number of installations in the world can be
 * counted. The first time, a POST to `<base>/register` announces the installation; after that, at every server
 * start and then every 24 hours, a POST to `<base>/ping` says it is still there. Both carry only the
 * installation's random id (`INSTANCE_UUID`) and the app version: no address, no library, user or book data.
 * The receiver adds the date itself.
 *
 * "First time" means until a registration was answered with a 2xx status; it is then remembered in the database
 * (`INSTALL_REGISTERED_AT`). An installation that was offline, or met an error, simply tries to register again at
 * the next start or daily tick.
 *
 * Never delays or breaks the server: requests are sent in the background and any failure is only logged at
 * debug level. Skipped for development builds (APP_VERSION unset or not a version number), so tests and local
 * work are not counted. Can be switched off with INSTALL_PING=false, from the environment or the admin portal.
 */
import axios from "axios";

/** Base address of the project's API unless INSTALL_PING_URL says otherwise (self-hosters can point it at their own collector). */
export const DEFAULT_PING_URL = "https://api.vaultisse.com/v1";

const TIMEOUT_MS = 8000;
const INTERVAL_MS = 24 * 60 * 60 * 1000;

export interface InstallPingOptions {
    /** @returns The installation's id (INSTANCE_UUID). */
    instanceUuid: () => string;
    /** @returns The running version (APP_VERSION, "dev" for a development build). */
    version: () => string;
    /** @returns Whether pinging is allowed (INSTALL_PING is not "false"). */
    enabled: () => boolean;
    /** @returns The base address; `/register` and `/ping` are added to it. */
    url: () => string;
    /** @returns Whether this installation was already registered. */
    isRegistered: () => Promise<boolean>;
    /** Remembers that this installation was registered. */
    markRegistered: () => Promise<void>;
    /** Receives a one-line debug message; the ping has nothing else to report. */
    debug: (message: string) => void;
}

/** What {@link InstallPing.send} did. */
export type PingKind = "register" | "ping";

/** Best-effort "this installation exists" messages: a registration once, then a ping at start and daily. */
export class InstallPing {
    private timer: NodeJS.Timeout | null = null;

    public constructor(private readonly options: InstallPingOptions) {
    }

    /**
     * Sends now and then every 24 hours. The switch is read on every tick, so turning it off in the admin
     * panel stops the messages without a restart. The timer never keeps the process alive.
     */
    public start(): void {
        this.stop();
        void this.send();
        this.timer = setInterval(() => void this.send(), INTERVAL_MS);
        this.timer.unref();
    }

    /** Stops the daily messages. */
    public stop(): void {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * Registers the installation if that never succeeded, otherwise pings. Never throws.
     * @returns What was sent, or null when nothing was (switched off, development build, no id, request failed).
     */
    public async send(): Promise<PingKind | null> {
        const {instanceUuid, version, enabled, url, isRegistered, markRegistered, debug} = this.options;
        try {
            if (!enabled() || !/\d+\.\d+\.\d+/.test(version())) {
                return null;
            }
            const id = instanceUuid();
            if (!id) {
                return null;
            }
            const kind: PingKind = (await isRegistered()) ? "ping" : "register";
            const res = await axios.post(`${url().replace(/\/+$/, "")}/${kind}`, {instanceUuid: id, version: version()}, {
                timeout: TIMEOUT_MS,
                headers: {"User-Agent": "vaultisse-install-ping"},
                validateStatus: () => true,
            });
            debug(`Installation ${kind} answered with HTTP ${res.status}.`);
            if (res.status < 200 || res.status >= 300) {
                return null;
            }
            if (kind === "register") {
                await markRegistered();
            }
            return kind;
        } catch (error) {
            debug(`Installation ping failed: ${error instanceof Error ? error.message : String(error)}`);
            return null;
        }
    }
}
