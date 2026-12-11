import * as fs from "fs";
import * as path from "path";
import request from "supertest";
import {setupTestApp} from "../helpers/testApp";
import {createAuthenticatedUser, nextFakeIp} from "../helpers/auth";
import {appService} from "../../src/AppService";

const app = setupTestApp();
const LOG_FILE = path.join(process.env.LOGGER_PATH as string, "bookStorage.log");

type LogRecord = Record<string, any>;

/** Every record in the log file, after the logger's write queue has drained. */
async function records(): Promise<LogRecord[]> {
    await appService.getLogger().flush();
    return fs.readFileSync(LOG_FILE, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
}

async function find(predicate: (r: LogRecord) => boolean): Promise<LogRecord[]> {
    return (await records()).filter(predicate);
}

const uniqueId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

describe("request context", () => {
    it("gives every response an X-Request-Id and honours one set by a trusted proxy", async () => {
        const generated = await request(app).get("/api/rest/app/version");
        expect(generated.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);

        const id = uniqueId("proxy-req");
        const res = await request(app).get("/api/rest/app/version").set("X-Request-Id", id);
        expect(res.headers["x-request-id"]).toBe(id);
    });

    it("ignores a malformed request id from the caller", async () => {
        const res = await request(app).get("/api/rest/app/version").set("X-Request-Id", "bad id\twith spaces");
        expect(res.headers["x-request-id"]).not.toContain("bad");
    });

    it("stamps the same trace.id on records written deep inside the request (sign-in repository, request log)", async () => {
        const user = await createAuthenticatedUser(app);
        const id = uniqueId("trace");
        const res = await request(app).post("/login").set("X-Forwarded-For", nextFakeIp()).set("X-Request-Id", id)
            .send({username: user.userCode, password: "wrong-password-1"});
        expect(res.status).toBeGreaterThanOrEqual(400);

        const found = await find((r) => r.trace?.id === id);
        const loginFailed = found.find((r) => r.event?.dataset === "vaultisse.auth" && r.event.action === "login_failed");
        expect(loginFailed).toBeDefined();
        expect(loginFailed?.event.outcome).toBe("failure");
    });

    it("records the country a trusted proxy reports", async () => {
        const id = uniqueId("geo");
        await request(app).get("/api/rest/does-not-exist").set("X-Request-Id", id).set("CF-IPCountry", "es");
        const [record] = await find((r) => r.trace?.id === id);
        expect(record.source.geo.country_iso_code).toBe("ES");
    });
});

describe("user activity events", () => {
    it("logs vault create, update, a refused update and delete, once each, with the request id", async () => {
        const owner = await createAuthenticatedUser(app, "Owner");
        const outsider = await createAuthenticatedUser(app, "Outsider");

        const createId = uniqueId("create");
        const created = await owner.agent.post("/api/rest/vault").set("X-Request-Id", createId).send({name: "Audit vault"});
        const vaultId = created.body.id;
        const createEvents = await find((r) => r.trace?.id === createId);
        expect(createEvents).toHaveLength(1);
        expect(createEvents[0]).toMatchObject({event: {dataset: "vaultisse.activity", action: "vault.create", outcome: "success"}, user: {type: "user"}});

        const deniedId = uniqueId("denied");
        const denied = await outsider.agent.put(`/api/rest/vault/${vaultId}`).set("X-Request-Id", deniedId).send({name: "Hijack"});
        expect(denied.status).toBeGreaterThanOrEqual(400);
        const deniedEvents = await find((r) => r.trace?.id === deniedId);
        // One record: the activity event, not also a generic http error record.
        expect(deniedEvents).toHaveLength(1);
        expect(deniedEvents[0]).toMatchObject({event: {action: "vault.update", outcome: "failure"}, entity: {type: "vault", id: vaultId}, http: {response: {status_code: denied.status}}});
        expect(deniedEvents[0].log.level).toBe("warn");

        const deleteId = uniqueId("delete");
        await owner.agent.delete(`/api/rest/vault/${vaultId}`).set("X-Request-Id", deleteId);
        const deleteEvents = await find((r) => r.trace?.id === deleteId);
        expect(deleteEvents.map((r) => r.event.action)).toEqual(["vault.delete"]);
    });

    it("logs a probe for an ebook file that isn't there as a failed ebook.download", async () => {
        const user = await createAuthenticatedUser(app);
        const id = uniqueId("dl");
        const res = await user.agent.get("/api/rest/book/999999999/file/999999999/download").set("X-Request-Id", id);
        expect(res.status).toBeGreaterThanOrEqual(400);

        const [event] = await find((r) => r.trace?.id === id);
        expect(event).toMatchObject({event: {dataset: "vaultisse.activity", category: "file", action: "ebook.download", outcome: "failure"}, entity: {type: "book_file", id: 999999999}});
    });

    it("logs registration", async () => {
        await createAuthenticatedUser(app);
        const registrations = await find((r) => r.event?.action === "account.register" && r.event.outcome === "success");
        expect(registrations.length).toBeGreaterThan(0);
    });
});

describe("OPDS events", () => {
    it("logs token creation, feed access and wrong tokens, and never the token itself", async () => {
        const user = await createAuthenticatedUser(app);
        const createRes = await user.agent.post("/api/rest/user/opds");
        expect(createRes.status).toBe(200);
        const token: string = createRes.body.token;

        const feedId = uniqueId("feed");
        const feed = await request(app).get(`/opds/${token}`).set("X-Request-Id", feedId);
        expect(feed.status).toBe(200);

        const badId = uniqueId("bad");
        const bad = await request(app).get(`/opds/${"x".repeat(token.length)}/all`).set("X-Request-Id", badId);
        expect(bad.status).toBe(401);

        const [feedEvent] = await find((r) => r.trace?.id === feedId);
        expect(feedEvent).toMatchObject({event: {dataset: "vaultisse.opds", action: "feed", outcome: "success"}, url: {path: "/opds/:token"}});
        expect(feedEvent.user.id).toEqual(expect.any(String));

        const badEvents = await find((r) => r.trace?.id === badId);
        expect(badEvents).toHaveLength(1);
        expect(badEvents[0]).toMatchObject({event: {dataset: "vaultisse.opds", action: "auth_failed", outcome: "failure"}});

        expect(await find((r) => r.event?.action === "opds.token_create")).not.toHaveLength(0);
        expect(fs.readFileSync(LOG_FILE, "utf8")).not.toContain(token);
    });
});
