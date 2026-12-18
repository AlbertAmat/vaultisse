/**
 * Tells the Vaultisse project that an installation exists, so the number of installations in the world can be
 * counted. At server start and then every 24 hours, a single POST carries the installation's random id (`INSTANCE_UUID`) and
 * the app version, nothing else: no address, no library, user or book data. The receiver adds the date itself.
 *
 * Never delays or breaks the server: the request is sent in the background and any failure is only logged at
 * debug level. Skipped for development builds (APP_VERSION unset or not a version number), so tests and local
 * work are not counted. Can be switched off with INSTALL_PING=false, from the environment or the admin portal.
 */
import axios from "axios";

/** Where the ping goes unless INSTALL_PING_URL says otherwise (self-hosters can point it at their own collector). */
export const DEFAULT_PING_URL = "https://trk.vaultisse.com/ping";

const TIMEOUT_MS = 8000;
const INTERVAL_MS = 24 * 60 * 60 * 1000;

export interface InstallPingOptions {
    /** @returns The installation's id (INSTANCE_UUID). */
    instanceUuid: () => string;
    /** @returns The running version (APP_VERSION, "dev" for a development build). */
    version: () => string;
    /** @returns Whether pinging is allowed (INSTALL_PING is not "false"). */
    enabled: () => boolean;
    /** @returns The endpoint to POST to. */
    url: () => string;
    /** Receives a one-line debug message; the ping has nothing else to report. */
    debug: (message: string) => void;
}

/** Best-effort "this installation exists" ping, at start and then daily. */
export class InstallPing {
    private timer: NodeJS.Timeout | null = null;

    public constructor(private readonly options: InstallPingOptions) {
    }

    /**
     * Pings now and then every 24 hours. The switch is read on every tick, so turning it off in the admin
     * panel stops the pings without a restart. The timer never keeps the process alive.
     */
    public start(): void {
        this.stop();
        this.send();
        this.timer = setInterval(() => this.send(), INTERVAL_MS);
        this.timer.unref();
    }

    /** Stops the daily pings. */
    public stop(): void {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * Sends the ping if allowed. Returns at once; the request runs in the background and never throws.
     * @returns Whether a request was started.
     */
    public send(): boolean {
        const {instanceUuid, version, enabled, url, debug} = this.options;
        if (!enabled()) {
            return false;
        }
        if (!/\d+\.\d+\.\d+/.test(version())) {
            return false;
        }
        const id = instanceUuid();
        if (!id) {
            return false;
        }
        axios.post(url(), {instanceUuid: id, version: version()}, {
            timeout: TIMEOUT_MS,
            headers: {"User-Agent": "vaultisse-install-ping"},
            validateStatus: () => true,
        }).then((res) => {
            debug(`Installation ping answered with HTTP ${res.status}.`);
        }).catch((error) => {
            debug(`Installation ping failed: ${error instanceof Error ? error.message : String(error)}`);
        });
        return true;
    }
}
