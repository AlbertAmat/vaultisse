/**
 * File + console logger. Appends one record per line to `bookStorage.log` inside `logDir` and mirrors
 * it to stdout/stderr (so `docker compose logs app` shows the same thing).
 *
 * Two formats, picked with `LOG_FORMAT`:
 *  - `json` (default): one JSON object per line, ECS-style field names, built for a SIEM such as Wazuh,
 *    Elastic or Loki. Newlines in messages are escaped by JSON, so a user can't forge a log line.
 *  - `text`: the older `[timestamp] [LEVEL]: message` lines, for people who tail the file by eye.
 *
 * The file is rotated by size (`LOG_MAX_SIZE_MB`, default 50, `0` = never; `LOG_MAX_FILES` rotated copies
 * are kept as `bookStorage.log.1`, `.2`, ...). A log shipper that follows the file by inode (the Wazuh agent
 * does) keeps up across a rotation.
 *
 * @example
 * const logger = new Logger("/var/log/vaultisse");
 * logger.info("Server running on port 3000;");
 * // json -> {"@timestamp":"2026-08-29T12:00:00.000Z","log":{"level":"info"},"message":"Server running on port 3000;","service":{"name":"vaultisse","version":"dev"},"host":{"name":"abc123"}}
 * // text -> [2026-08-29T12:00:00.000Z] [INFO]: Server running on port 3000;
 */
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

/**
 * Severity of a log line, from the most verbose to the most severe.
 */
export type LogLevel = "debug" | "info" | "warn" | "error";
/**
 * Output format of the log file: one JSON object per line (`json`) or readable text (`text`).
 */
export type LogFormat = "json" | "text";
/** Extra structured fields merged into a JSON record (ignored in `text` format). */
export type LogFields = Record<string, unknown>;

/** Longest message written, so one huge stack trace can't blow past a shipper's line limit (Wazuh: 64 KB). */
const MAX_MESSAGE_CHARS = 16000;
/**
 * Default size, in megabytes, at which the log file is rotated.
 */
const DEFAULT_MAX_SIZE_MB = 50;
/**
 * Default number of log files kept (the current one plus the rotated ones).
 */
const DEFAULT_MAX_FILES = 5;

/**
 * @param value Raw env value.
 * @param fallback Used when the value is missing or not a non-negative integer.
 * @returns The parsed number.
 */
function envInt(value: string | undefined, fallback: number): number {
    const n = Number(value);
    return value !== undefined && value.trim() !== "" && Number.isInteger(n) && n >= 0 ? n : fallback;
}

/**
 * Turns a line of the log file into the readable `[timestamp] [LEVEL]: message` form, whichever format it
 * was written in. Used by the admin portal's log viewer.
 * @param line One line of the log file.
 * @returns The line as text; unparseable lines are returned unchanged.
 */
export function toDisplayLine(line: string): string {
    if (!line.startsWith("{")) {
        return line;
    }
    try {
        const record = JSON.parse(line) as {"@timestamp"?: string; log?: {level?: string}; message?: string};
        return `[${record["@timestamp"] ?? ""}] [${String(record.log?.level ?? "info").toUpperCase()}]: ${record.message ?? ""}`;
    } catch {
        return line;
    }
}

/**
 * File logger with size-based rotation. Writes one line per record, in order, to `bookStorage.log`
 * inside the configured log folder; when the file grows past the limit it is renamed to `.1`, `.2`,
 * ... and the oldest is dropped. Supports a JSON format (for log shippers) and a plain text format,
 * and is configured from the environment (and live from the admin portal).
 */
export class Logger {
    /** Absolute, resolved path to the log directory. */
    private readonly logDir: string;

    /** Absolute path to the log file (`<logDir>/bookStorage.log`). */
    private readonly logFilePath: string;

    /**
     * Current output format.
     */
    private format: LogFormat = "json";
    /**
     * Size, in bytes, at which the file is rotated.
     */
    private maxBytes = DEFAULT_MAX_SIZE_MB * 1024 * 1024;
    /**
     * How many files are kept, counting the current one.
     */
    private maxFiles = DEFAULT_MAX_FILES;
    /**
     * Whether every HTTP request is logged (LOG_ACCESS).
     */
    private accessLog = false;
    /**
     * Whether the name typed in a failed sign-in is logged (LOG_FAILED_USERNAMES); turn it off to
     * keep typed passwords-in-the-username-field out of the logs.
     */
    private failedUsernames = true;
    /**
     * Name of this machine, written to every JSON record.
     */
    private readonly hostName = os.hostname();
    /** Bytes in the current log file, tracked so rotation needs no `stat` per line. */
    private size = 0;
    /** Pending writes, in order. */
    private queue: Promise<void> = Promise.resolve();

    /** @param logDir Directory to write `bookStorage.log` into; created if missing. */
    public constructor(logDir: string) {
        this.logDir = path.resolve(logDir);
        this.ensureLogDirectoryExists();
        this.logFilePath = path.join(this.logDir, `bookStorage.log`);
        this.configure(process.env);
        try {
            this.size = fs.statSync(this.logFilePath).size;
        } catch {
            this.size = 0;
        }
    }

    /**
     * Applies the `LOG_*` settings. Called again when they are changed in the admin portal, so no restart is needed.
     * @param env `process.env`, or `process.env` with the portal overrides on top.
     */
    public configure(env: NodeJS.ProcessEnv): void {
        this.format = env.LOG_FORMAT?.trim().toLowerCase() === "text" ? "text" : "json";
        this.maxBytes = envInt(env.LOG_MAX_SIZE_MB, DEFAULT_MAX_SIZE_MB) * 1024 * 1024;
        this.maxFiles = Math.max(1, envInt(env.LOG_MAX_FILES, DEFAULT_MAX_FILES));
        this.accessLog = env.LOG_ACCESS === "true";
        this.failedUsernames = env.LOG_FAILED_USERNAMES !== "false";
    }

    /** @returns Whether successful requests are logged too (`LOG_ACCESS`). */
    public logsAccess(): boolean {
        return this.accessLog;
    }

    /** @returns Whether the username typed into a failed sign-in is logged (`LOG_FAILED_USERNAMES`). */
    public logsFailedUsernames(): boolean {
        return this.failedUsernames;
    }

    /** @returns Absolute path of the log file (read by the admin portal's log viewer). */
    public getLogFilePath(): string {
        return this.logFilePath;
    }

    /** @returns The format records are written in. */
    public getFormat(): LogFormat {
        return this.format;
    }

    // Ensure the log directory exists
    private ensureLogDirectoryExists(): void {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }

    /**
     * Renders one record, newline included.
     * @param level Severity.
     * @param message Human-readable message.
     * @param fields Extra structured fields (JSON format only).
     * @returns The line to write.
     */
    private render(level: LogLevel, message: string, fields?: LogFields): string {
        const text = message.length > MAX_MESSAGE_CHARS ? `${message.slice(0, MAX_MESSAGE_CHARS)} ...[truncated]` : message;
        const timestamp = new Date().toISOString();
        if (this.format === "text") {
            return `[${timestamp}] [${level.toUpperCase()}]: ${text}\n`;
        }
        const record: Record<string, unknown> = {"@timestamp": timestamp, log: {level}, message: text};
        for (const [key, value] of Object.entries(fields ?? {})) {
            if (!(key in record) && value !== undefined) {
                record[key] = value;
            }
        }
        // Set last so structured fields can never overwrite who wrote the record.
        record.service = {name: "vaultisse", version: process.env.APP_VERSION || "dev"};
        record.host = {name: this.hostName};
        return `${JSON.stringify(record)}\n`;
    }

    /**
     * Moves the current file to `.1` (shifting older copies up, dropping the oldest) once the next line
     * would push it past the size limit. Runs inside the write queue, so no append can land in between.
     * Never throws: a log that can't rotate must not stop the server.
     * @param incoming Bytes about to be appended.
     */
    private async rotateIfNeeded(incoming: number): Promise<void> {
        if (this.maxBytes <= 0 || this.size + incoming <= this.maxBytes || this.size === 0) {
            this.size += incoming;
            return;
        }
        try {
            for (let i = this.maxFiles; i >= 2; i--) {
                await this.renameIfExists(`${this.logFilePath}.${i - 1}`, `${this.logFilePath}.${i}`);
            }
            await this.renameIfExists(this.logFilePath, `${this.logFilePath}.1`);
        } catch (err) {
            process.stderr.write(`Log rotation failed: ${err}\n`);
        }
        this.size = incoming;
    }

    /**
     * Renames a file, ignoring the error when it does not exist (a rotation step for a file that
     * was never created).
     *
     * @param from Current path.
     * @param to New path.
     */
    private async renameIfExists(from: string, to: string): Promise<void> {
        try {
            await fs.promises.rename(from, to);
        } catch (err) {
            if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
                throw err;
            }
        }
    }

    /**
     * Resolves once every line written so far has reached the file (for tests and a clean shutdown).
     * @returns A promise that never rejects.
     */
    public flush(): Promise<void> {
        return this.queue;
    }

    // Write a log entry with a timestamp
    private writeLog(level: LogLevel, message: string, fields?: LogFields): void {
        const logEntry = this.render(level, message, fields);

        (level === "error" ? process.stderr : process.stdout).write(logEntry);

        // One queue for rotate-then-append, so lines stay in order and none lands in a file that was just moved.
        this.queue = this.queue.then(async () => {
            await this.rotateIfNeeded(Buffer.byteLength(logEntry));
            try {
                await fs.promises.appendFile(this.logFilePath, logEntry);
            } catch (err) {
                console.error("Failed to write log:", err);
            }
        });
    }

    /** Log an informational message, e.g. `logger.info("Server running on port 3000;")`. */
    info(message: string, fields?: LogFields): void {
        this.writeLog("info", message, fields);
    }

    /** Log a warning message. */
    warn(message: string, fields?: LogFields): void {
        this.writeLog("warn", message, fields);
    }

    /** Log an error message, typically `err.toString()` from a caught exception. */
    error(message: string, fields?: LogFields): void {
        this.writeLog("error", message, fields);
    }

    /**
     * Log at an explicit level. For callers that pick the level from a result (see EventLog).
     * @param level Severity.
     * @param message Human-readable message.
     * @param fields Extra structured fields.
     */
    log(level: Exclude<LogLevel, "debug">, message: string, fields?: LogFields): void {
        this.writeLog(level, message, fields);
    }

    /**
     * Log an error and write it to the file before returning. For the last words of a dying process:
     * the asynchronous write of `error()` is lost when `process.exit()` follows.
     */
    errorSync(message: string): void {
        const logEntry = this.render("error", message);
        process.stderr.write(logEntry);
        try {
            this.size += Buffer.byteLength(logEntry); // no rotation here: the process is on its way out
            fs.appendFileSync(this.logFilePath, logEntry);
        } catch (err) {
            process.stderr.write(`Failed to write log: ${err}\n`);
        }
    }

    /**
     * Log a verbose diagnostic message - request traces, raw SQL text,
     * record names/ids - that may include personal data (borrower/author/
     * customer names, usernames) and should never ship to production logs
     * by default. Only written when `DEBUG_LOGGING=true`; a silent no-op
     * otherwise, so call sites don't need to guard themselves.
     */
    debug(message: string): void {
        if (process.env.DEBUG_LOGGING !== "true") {
            return;
        }
        this.writeLog("debug", message);
    }
}
