import {setupTestApp} from "../helpers/testApp";
import {createAuthenticatedUser, ITestUser} from "../helpers/auth";
import {appService} from "../../src/AppService";
import {MailService} from "../../src/services/MailService";

const sent: {to: string; subject: string; text: string}[] = [];
jest.mock("nodemailer", () => ({
    __esModule: true,
    default: {
        createTransport: () => ({
            sendMail: async (mail: any) => {
                sent.push({to: mail.to.address, subject: mail.subject, text: mail.text});
            },
        }),
    },
}));

const app = setupTestApp();

/** Waits for the fire-and-forget notification to reach the fake transport. */
async function mailTo(address: string, subject: string) {
    for (let i = 0; i < 100; i++) {
        const mail = sent.find((m) => m.to === address && m.subject.includes(subject));
        if (mail) {
            return mail;
        }
        await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error(`No "${subject}" mail to ${address}`);
}

/** Admin with a loans vault holding one book with one copy, plus a borrower in that vault. */
async function setup() {
    const db = () => appService.getDatabasePool();
    // Mail stays off while registering: with it on, new accounts must verify before logging in.
    appService.getMailService().reconfigure(null);
    const admin = await createAuthenticatedUser(app, "Owner");
    const bob = await createAuthenticatedUser(app, "Bob");
    appService.getMailService().reconfigure(MailService.readConfig({SMTP_HOST: "smtp.test.invalid", SMTP_FROM: "library@example.com", FRONT_END_URL: "http://localhost:5173"}));
    await db().query("UPDATE users SET email_verified = TRUE WHERE email = ANY($1)", [[admin.email, bob.email]]);

    const vaultId = (await admin.agent.post("/api/rest/vault").send({name: "Family"})).body.id;
    await admin.agent.put(`/api/rest/vault/${vaultId}/active`);
    await admin.agent.put(`/api/rest/vault/${vaultId}`).send({name: "Family", loansEnabled: true});
    const invite = (await admin.agent.get(`/api/rest/vault/${vaultId}`)).body.invitationUuid;
    await bob.agent.post(`/api/rest/vault/join/${invite}`);
    const bobId = (await bob.agent.get("/api/rest/app/policy")).body.user.id;
    await admin.agent.put(`/api/rest/vault/${vaultId}/members/${bobId}`).send({status: 1, role: 2});
    await bob.agent.put(`/api/rest/vault/${vaultId}/active`);

    const bookId = (await admin.agent.post("/api/rest/book").field("name", "The Hobbit")).body;
    const locationId = (await admin.agent.post("/api/rest/location").send({name: "Shelf"})).body.id;
    expect((await admin.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId})).status).toBeLessThan(300);

    return {admin, bob, vaultId, bookId: Number(bookId)};
}

const request = (user: ITestUser, bookId: number, note?: string) => user.agent.post("/api/rest/loans/requests").send({bookId, note});

describe("requests to borrow", () => {
    it("emails the lenders, shows as pending, and becomes a loan when approved", async () => {
        const {admin, bob, bookId} = await setup();

        const created = await request(bob, bookId, "For Sunday?");
        expect(created.status).toBe(201);
        const mail = await mailTo(admin.email, "asked to borrow");
        expect(mail.text).toContain("For Sunday?");
        expect(sent.filter((m) => m.to === bob.email && m.subject.includes("asked to borrow"))).toHaveLength(0);

        expect((await request(bob, bookId)).status).toBe(409);
        expect((await bob.agent.get("/api/rest/loans/requests/mine")).body.requests).toEqual([expect.objectContaining({bookName: "The Hobbit", note: "For Sunday?"})]);
        expect((await bob.agent.get(`/api/rest/book/${bookId}`)).body).toMatchObject({pending_requests: 1, my_request_id: created.body.id});
        expect((await admin.agent.get(`/api/rest/book/${bookId}`)).body).toMatchObject({pending_requests: 1, my_request_id: null});

        expect((await bob.agent.get("/api/rest/loans/requests")).status).toBe(403);
        expect((await bob.agent.post(`/api/rest/loans/requests/${created.body.id}/approve`)).status).toBe(403);
        expect((await admin.agent.get("/api/rest/loans/requests")).body.requests).toEqual([expect.objectContaining({requesterName: "Bob", availableCopies: 1})]);

        expect((await admin.agent.post(`/api/rest/loans/requests/${created.body.id}/approve`)).status).toBe(200);
        await mailTo(bob.email, "was approved");
        expect((await bob.agent.get("/api/rest/loans/mine")).body.loans).toHaveLength(1);
        expect((await bob.agent.get("/api/rest/loans/mine/history")).body.rows).toHaveLength(1);
        expect((await bob.agent.get("/api/rest/loans/requests/mine")).body.requests).toEqual([]);
        expect((await admin.agent.post(`/api/rest/loans/requests/${created.body.id}/approve`)).status).toBe(404);
    });

    it("can be declined or cancelled, leaving the copy available", async () => {
        const {admin, bob, bookId} = await setup();

        const first = (await request(bob, bookId)).body.id;
        expect((await admin.agent.post(`/api/rest/loans/requests/${first}/decline`)).status).toBe(200);
        await mailTo(bob.email, "was declined");

        const second = (await request(bob, bookId)).body.id;
        expect((await admin.agent.delete(`/api/rest/loans/requests/${second}`)).status).toBe(404);
        expect((await bob.agent.delete(`/api/rest/loans/requests/${second}`)).status).toBe(200);
        expect((await admin.agent.get("/api/rest/loans/requests")).body.requests).toEqual([]);
        expect((await bob.agent.get("/api/rest/loans/mine")).body.loans).toEqual([]);
    });

    it("is only offered when someone else in the vault can approve", async () => {
        const {admin, bob, bookId} = await setup();

        // The owner is the only one who can lend, so has nobody to ask.
        expect((await admin.agent.get(`/api/rest/book/${bookId}`)).body.has_other_lender).toBe(false);
        expect((await request(admin, bookId)).status).toBe(409);
        expect((await bob.agent.get(`/api/rest/book/${bookId}`)).body.has_other_lender).toBe(true);
    });

    it("rejects bad input, other vaults' books and vaults with loans off", async () => {
        const {bob, bookId} = await setup();
        appService.getMailService().reconfigure(null);
    const outsider = await createAuthenticatedUser(app, "Outsider");

        expect((await request(bob, bookId, "x".repeat(501))).status).toBe(400);
        expect((await request(bob, 999999999)).status).toBe(404);
        // A new account's own vault has loans off.
        expect((await request(outsider, bookId)).status).toBe(400);
    });
});
