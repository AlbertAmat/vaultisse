import axios from "axios";
import {InstallPing, InstallPingOptions} from "../../src/services/InstallPing";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const ID = "11111111-2222-3333-4444-555555555555";

function make(overrides: Partial<InstallPingOptions> = {}, registered = false) {
    const debug = jest.fn();
    const state = {registered};
    const markRegistered = jest.fn(async () => {
        state.registered = true;
    });
    const ping = new InstallPing({
        instanceUuid: () => ID,
        version: () => "1.3.15",
        enabled: () => true,
        url: () => "https://example.test/v1/",
        isRegistered: async () => state.registered,
        markRegistered,
        debug,
        ...overrides,
    });
    return {ping, debug, markRegistered, state};
}

describe("InstallPing", () => {
    beforeEach(() => mockedAxios.post.mockReset());

    it("registers the first time, sending the id and the version only, then pings", async () => {
        mockedAxios.post.mockResolvedValue({status: 200});
        const {ping, markRegistered} = make();
        expect(await ping.send()).toBe("register");
        expect(mockedAxios.post.mock.calls[0][0]).toBe("https://example.test/v1/register");
        expect(mockedAxios.post.mock.calls[0][1]).toEqual({instanceUuid: ID, version: "1.3.15"});
        expect(markRegistered).toHaveBeenCalledTimes(1);

        expect(await ping.send()).toBe("ping");
        expect(mockedAxios.post.mock.calls[1][0]).toBe("https://example.test/v1/ping");
        expect(mockedAxios.post.mock.calls[1][1]).toEqual({instanceUuid: ID, version: "1.3.15"});
        expect(markRegistered).toHaveBeenCalledTimes(1);
    });

    it("keeps trying to register until the server accepts it", async () => {
        const {ping, markRegistered} = make();
        mockedAxios.post.mockResolvedValueOnce({status: 503});
        expect(await ping.send()).toBeNull();
        mockedAxios.post.mockRejectedValueOnce(new Error("getaddrinfo ENOTFOUND"));
        expect(await ping.send()).toBeNull();
        expect(markRegistered).not.toHaveBeenCalled();
        mockedAxios.post.mockResolvedValueOnce({status: 201});
        expect(await ping.send()).toBe("register");
        expect(markRegistered).toHaveBeenCalledTimes(1);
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

        const second = make({isRegistered: async () => { throw new Error("db down"); }});
        expect(await second.ping.send()).toBeNull();
        expect(second.debug).toHaveBeenCalledWith(expect.stringContaining("db down"));
    });

    it("sends at start and then every 24 hours until stopped", async () => {
        jest.useFakeTimers();
        try {
            mockedAxios.post.mockResolvedValue({status: 200});
            const {ping} = make({}, true);
            ping.start();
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
