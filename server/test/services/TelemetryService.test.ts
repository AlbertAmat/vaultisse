import axios from "axios";
import {TELEMETRY_BASE_URL, TelemetryService, TelemetryOptions} from "../../src/services/TelemetryService";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const ID = "11111111-2222-3333-4444-555555555555";

function make(overrides: Partial<TelemetryOptions> = {}) {
    const debug = jest.fn();
    const ping = new TelemetryService({
        instanceUuid: () => ID,
        version: () => "1.3.15",
        enabled: () => true,
        debug,
        ...overrides,
    });
    return {ping, debug};
}

describe("TelemetryService", () => {
    it("always talks to the project's own API", () => {
        expect(TELEMETRY_BASE_URL).toBe("https://api.vaultisse.com/v1");
    });

    beforeEach(() => mockedAxios.post.mockReset());

    it("registers a new installation, sending the id and the version only, then pings", async () => {
        mockedAxios.post.mockResolvedValue({status: 200});
        const {ping} = make();
        ping.start(true);
        await new Promise((resolve) => setImmediate(resolve));
        // start() already sent the registration; the explicit send() is the next message.
        await ping.send();
        expect(mockedAxios.post.mock.calls[0][0]).toBe(`${TELEMETRY_BASE_URL}/register`);
        expect(mockedAxios.post.mock.calls[0][1]).toEqual({instanceUuid: ID, version: "1.3.15"});
        expect(mockedAxios.post.mock.calls[1][0]).toBe(`${TELEMETRY_BASE_URL}/ping`);
        expect(mockedAxios.post.mock.calls[1][1]).toEqual({instanceUuid: ID, version: "1.3.15"});
        ping.stop();
    });

    it("only pings an installation that already existed", async () => {
        mockedAxios.post.mockResolvedValue({status: 200});
        const {ping} = make();
        ping.start(false);
        await new Promise((resolve) => setImmediate(resolve));
        await ping.send();
        expect(mockedAxios.post.mock.calls.map((call) => call[0])).toEqual([`${TELEMETRY_BASE_URL}/ping`, `${TELEMETRY_BASE_URL}/ping`]);
        ping.stop();
    });

    it("keeps trying to register until the server accepts it", async () => {
        const {ping} = make();
        ping.start(true);
        ping.stop();
        mockedAxios.post.mockReset();
        mockedAxios.post.mockResolvedValueOnce({status: 503});
        expect(await ping.send()).toBeNull();
        mockedAxios.post.mockRejectedValueOnce(new Error("getaddrinfo ENOTFOUND"));
        expect(await ping.send()).toBeNull();
        mockedAxios.post.mockResolvedValueOnce({status: 201});
        expect(await ping.send()).toBe("register");
        mockedAxios.post.mockResolvedValueOnce({status: 200});
        expect(await ping.send()).toBe("ping");
    });

    it("sends nothing when switched off, for a development build, or without an id", async () => {
        expect(await make({enabled: () => false}).ping.send()).toBeNull();
        expect(await make({version: () => "dev"}).ping.send()).toBeNull();
        expect(await make({instanceUuid: () => ""}).ping.send()).toBeNull();
        expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it("never throws, and only logs, when the request or the database fails", async () => {
        mockedAxios.post.mockRejectedValue(new Error("getaddrinfo ENOTFOUND"));
        const first = make();
        expect(await first.ping.send()).toBeNull();
        expect(first.debug).toHaveBeenCalledWith(expect.stringContaining("ENOTFOUND"));

        const second = make({instanceUuid: () => { throw new Error("id unavailable"); }});
        expect(await second.ping.send()).toBeNull();
        expect(second.debug).toHaveBeenCalledWith(expect.stringContaining("id unavailable"));
    });

    it("sends at start and then every 24 hours until stopped", async () => {
        jest.useFakeTimers();
        try {
            mockedAxios.post.mockResolvedValue({status: 200});
            const {ping} = make();
            ping.start(false);
            await jest.advanceTimersByTimeAsync(0);
            expect(mockedAxios.post).toHaveBeenCalledTimes(1);
            await jest.advanceTimersByTimeAsync(24 * 60 * 60 * 1000);
            expect(mockedAxios.post).toHaveBeenCalledTimes(2);
            ping.stop();
            await jest.advanceTimersByTimeAsync(48 * 60 * 60 * 1000);
            expect(mockedAxios.post).toHaveBeenCalledTimes(2);
        } finally {
            jest.useRealTimers();
        }
    });
});
