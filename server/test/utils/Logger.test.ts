import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {Logger, toDisplayLine} from "../../src/utils/Logger";
import {logEvent, setEventLogger} from "../../src/utils/EventLog";

const ENV_KEYS = ["LOG_FORMAT", "LOG_MAX_SIZE_MB", "LOG_MAX_FILES"];


describe("Logger", () => {
    let dir: string;
    let logger: Logger;
    const saved: Record<string, string | undefined> = {};

    beforeEach(() => {
        dir = fs.mkdtempSync(path.join(os.tmpdir(), "logger-"));
        for (const key of ENV_KEYS) {
            saved[key] = process.env[key];
            delete process.env[key];
        }
        jest.spyOn(process.stdout, "write").mockImplementation(() => true);
        jest.spyOn(process.stderr, "write").mockImplementation(() => true);
    });

    afterEach(() => {
        jest.restoreAllMocks();
        setEventLogger(null);
        for (const key of ENV_KEYS) {
            if (saved[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = saved[key];
            }
        }
        fs.rmSync(dir, {recursive: true, force: true});
    });

    const lines = () => fs.readFileSync(path.join(dir, "bookStorage.log"), "utf8").split("\n").filter(Boolean);

    it("writes one JSON object per line by default, with ECS-style names", async () => {
        logger = new Logger(dir);
        logger.warn("something odd", {custom: {a: 1}});
        await logger.flush();

        const record = JSON.parse(lines()[0]);
        expect(record).toMatchObject({log: {level: "warn"}, message: "something odd", custom: {a: 1}, service: {name: "vaultisse"}});
        expect(record["@timestamp"]).toMatch(/^\d{4}-\d\d-\d\dT/);
        expect(record.host.name).toEqual(expect.any(String));
    });

    it("cannot be made to forge a record: newlines are escaped and fields can't overwrite the service", async () => {
        logger = new Logger(dir);
        logger.info('login ok\n{"log":{"level":"error"},"message":"forged"}', {service: {name: "attacker"}});
        await logger.flush();

        expect(lines()).toHaveLength(1);
        const record = JSON.parse(lines()[0]);
        expect(record.log.level).toBe("info");
        expect(record.service.name).toBe("vaultisse");
    });

    it("takes new settings from configure() without being recreated", () => {
        logger = new Logger(dir);
        logger.configure({LOG_FORMAT: "text", LOG_ACCESS: "true", LOG_FAILED_USERNAMES: "false"});
        expect([logger.getFormat(), logger.logsAccess(), logger.logsFailedUsernames()]).toEqual(["text", true, false]);
        logger.configure({});
        expect([logger.getFormat(), logger.logsAccess(), logger.logsFailedUsernames()]).toEqual(["json", false, true]);
    });

    it("writes the older text format when LOG_FORMAT=text", async () => {
        process.env.LOG_FORMAT = "text";
        logger = new Logger(dir);
        logger.error("boom", {ignored: true});
        await logger.flush();

        expect(lines()[0]).toMatch(/^\[\d{4}-.+Z\] \[ERROR\]: boom$/);
    });

    it("cuts a huge message so a shipper's line limit isn't exceeded", async () => {
        logger = new Logger(dir);
        logger.error("x".repeat(100000));
        await logger.flush();

        expect(lines()[0].length).toBeLessThan(20000);
        expect(JSON.parse(lines()[0]).message).toContain("[truncated]");
    });

    it("rotates by size and keeps a limited number of old files", async () => {
        process.env.LOG_MAX_SIZE_MB = "1";
        process.env.LOG_MAX_FILES = "2";
        logger = new Logger(dir);
        const chunk = "y".repeat(10000);
        for (let i = 0; i < 250; i++) { // ~2.5 MB against a 1 MB limit
            logger.info(chunk);
        }
        await logger.flush();

        const files = fs.readdirSync(dir).sort();
        expect(files).toEqual(["bookStorage.log", "bookStorage.log.1", "bookStorage.log.2"]);
        expect(fs.statSync(path.join(dir, "bookStorage.log")).size).toBeLessThan(1024 * 1024 + 20000);
    });

    it("never rotates when LOG_MAX_SIZE_MB=0", async () => {
        process.env.LOG_MAX_SIZE_MB = "0";
        logger = new Logger(dir);
        for (let i = 0; i < 150; i++) {
            logger.info("z".repeat(10000));
        }
        await logger.flush();

        expect(fs.readdirSync(dir)).toEqual(["bookStorage.log"]);
    });

    it("toDisplayLine turns JSON lines back into the readable form and leaves text alone", () => {
        const json = JSON.stringify({"@timestamp": "2026-01-01T00:00:00.000Z", log: {level: "warn"}, message: "hello"});
        expect(toDisplayLine(json)).toBe("[2026-01-01T00:00:00.000Z] [WARN]: hello");
        expect(toDisplayLine("[t] [INFO]: plain")).toBe("[t] [INFO]: plain");
        expect(toDisplayLine("{not json")).toBe("{not json");
    });

    describe("logEvent", () => {
        it("writes the SIEM fields: dataset, action, outcome, source.ip and the top-level srcip", async () => {
            logger = new Logger(dir);
            setEventLogger(logger);
            logEvent({
                dataset: "vaultisse.auth", action: "login_failed", outcome: "failure", reason: "2fa: locked",
                message: "User sign-in failed", ip: "203.0.113.9", user: {id: 7, name: "bob@example.com", type: "user"},
            });
            await logger.flush();

            const record = JSON.parse(lines()[0]);
            expect(record.log.level).toBe("warn");
            expect(record.event).toEqual({kind: "event", dataset: "vaultisse.auth", category: "authentication", action: "login_failed", outcome: "failure", reason: "2fa: locked"});
            expect(record.source.ip).toBe("203.0.113.9");
            expect(record.srcip).toBe("203.0.113.9");
            expect(record.user).toEqual({id: "7", name: "bob@example.com", type: "user"});
            expect(record.component).toBe("api");
        });

        it("logs successes at info and admin sign-in actions as authentication", async () => {
            logger = new Logger(dir);
            setEventLogger(logger);
            logEvent({dataset: "vaultisse.admin", component: "admin", action: "auth.login", outcome: "success", message: "m", user: {id: 1, name: "a@b.c", type: "admin"}});
            await logger.flush();

            const record = JSON.parse(lines()[0]);
            expect(record.log.level).toBe("info");
            expect(record.event.category).toBe("authentication");
            expect(record.component).toBe("admin");
            expect(record.srcip).toBeUndefined();
        });

        it("masks secret-looking keys, cuts long values and limits depth in details", async () => {
            logger = new Logger(dir);
            setEventLogger(logger);
            logEvent({
                dataset: "vaultisse.admin", action: "settings.update", outcome: "success", message: "m",
                details: {smtpPassword: "hunter2", apiKey: "k", note: "n".repeat(1000), nested: {a: {b: {c: {d: 1}}}}, keep: "yes"},
            });
            await logger.flush();

            const text = lines()[0];
            expect(text).not.toContain("hunter2");
            const {details} = JSON.parse(text);
            expect(details.smtpPassword).toBe("[redacted]");
            expect(details.apiKey).toBe("[redacted]");
            expect(details.note.length).toBeLessThan(310);
            expect(details.keep).toBe("yes");
            expect(JSON.stringify(details.nested)).toContain("[truncated]");
        });

        it("is a silent no-op until a logger is set", () => {
            expect(() => logEvent({dataset: "vaultisse.http", action: "request", outcome: "failure", message: "m"})).not.toThrow();
        });
    });
});
