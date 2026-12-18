/**
 * Anonymous telemetry: tells the Vaultisse project that an installation exists, so the number of installations in the world can be
 * counted. The first time, a POST to `<base>/register` announces the installation; after that, at every server
 * start and then every 24 hours, a POST to `<base>/ping` says it is still there. Both carry only the
 * installation's random id (`INSTANCE_UUID`) and the app version: no address, no library, user or book data.
 * The receiver adds the date itself.
 *
 * "First time" is the moment the server creates the installation's id, i.e. its first start (the caller says so
 * in {@link TelemetryService.start}). If that registration isn't accepted, it is retried on the daily tick while the
 * process runs; after that, the pings are all the project hears, so the receiver should treat an unknown id in a
 * ping as a new installation.
 *
 * Never delays or breaks the server: requests are sent in the background and any failure is only logged at
 * debug level. Skipped for development builds (APP_VERSION unset or not a version number), so tests and local
 * work are not counted. On by default; switched off with TELEMETRY_ENABLED=false (environment or admin portal), or the standard
 * DO_NOT_TRACK=1.
 */
import axios from "axios";

/** Base address of the project's API unless TELEMETRY_URL says otherwise (self-hosters can point it at their own collector). */
export const DEFAULT_TELEMETRY_URL = "https://api.vaultisse.com/v1";

const TIMEOUT_MS = 8000;
const INTERVAL_MS = 24 * 60 * 60 * 1000;

export interface TelemetryOptions {
    /** @returns The installation's id (INSTANCE_UUID). */
    instanceUuid: () => string;
    /** @returns The running version (APP_VERSION, "dev" for a development build). */
    version: () => string;
    /** @returns Whether sending is allowed (TELEMETRY_ENABLED is not "false" and DO_NOT_TRACK is not set). */
    enabled: () => boolean;
    /** @returns The base address; `/register` and `/ping` are added to it. */
    url: () => string;
    /** Receives a one-line debug message; the ping has nothing else to report. */
    debug: (message: string) => void;
}

/** What {@link TelemetryService.send} did. */
export type PingKind = "register" | "ping";

/** Best-effort "this installation exists" messages: a registration once, then a ping at start and daily. */
export class TelemetryService {
    private timer: NodeJS.Timeout | null = null;
    private registerPending = false;

    public constructor(private readonly options: TelemetryOptions) {
    }

    /**
     * Sends now and then every 24 hours. The switch is read on every tick, so turning it off in the admin
     * panel stops the messages without a restart. The timer never keeps the process alive.
     * @param isNewInstallation True when this start created the installation's id: the first message is then a registration.
     */
    public start(isNewInstallation: boolean): void {
        this.stop();
        this.registerPending = isNewInstallation;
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
     * Registers the installation if this start created it and that wasn't accepted yet, otherwise pings. Never throws.
     * @returns What was sent, or null when nothing was (switched off, development build, no id, request failed).
     */
    public async send(): Promise<PingKind | null> {
        const {instanceUuid, version, enabled, url, debug} = this.options;
        try {
            if (!enabled() || !/\d+\.\d+\.\d+/.test(version())) {
                return null;
            }
            const id = instanceUuid();
            if (!id) {
                return null;
            }
            const kind: PingKind = this.registerPending ? "register" : "ping";
            const res = await axios.post(`${url().replace(/\/+$/, "")}/${kind}`, {instanceUuid: id, version: version()}, {
                timeout: TIMEOUT_MS,
                headers: {"User-Agent": "vaultisse-telemetry"},
                validateStatus: () => true,
            });
            debug(`Telemetry ${kind} answered with HTTP ${res.status}.`);
            if (res.status < 200 || res.status >= 300) {
                return null;
            }
            if (kind === "register") {
                this.registerPending = false;
            }
            return kind;
        } catch (error) {
            debug(`Telemetry failed: ${error instanceof Error ? error.message : String(error)}`);
            return null;
        }
    }
}
