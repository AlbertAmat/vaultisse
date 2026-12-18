import axios from "axios";
import {InstallPing, InstallPingOptions} from "../../src/services/InstallPing";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

function make(overrides: Partial<InstallPingOptions> = {}) {
    const debug = jest.fn();
    const ping = new InstallPing({
        instanceUuid: () => "11111111-2222-3333-4444-555555555555",
        version: () => "1.3.15",
        enabled: () => true,
        url: () => "https://example.test/ping",
        debug,
        ...overrides,
    });
    return {ping, debug};
}

describe("InstallPing", () => {
    beforeEach(() => mockedAxios.post.mockReset());

    it("posts the instance id and the version, nothing else", () => {
        mockedAxios.post.mockResolvedValue({status: 200});
        expect(make().ping.send()).toBe(true);
        expect(mockedAxios.post).toHaveBeenCalledTimes(1);
        expect(mockedAxios.post.mock.calls[0][0]).toBe("https://example.test/ping");
        expect(mockedAxios.post.mock.calls[0][1]).toEqual({instanceUuid: "11111111-2222-3333-4444-555555555555", version: "1.3.15"});
    });

    it("sends nothing when switched off, for a development build, or without an id", () => {
        expect(make({enabled: () => false}).ping.send()).toBe(false);
        expect(make({version: () => "dev"}).ping.send()).toBe(false);
        expect(make({instanceUuid: () => ""}).ping.send()).toBe(false);
        expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it("never throws when the request fails, and only logs it", async () => {
        mockedAxios.post.mockRejectedValue(new Error("getaddrinfo ENOTFOUND"));
        const {ping, debug} = make();
        expect(ping.send()).toBe(true);
        await new Promise((resolve) => setImmediate(resolve));
        expect(debug).toHaveBeenCalledWith(expect.stringContaining("ENOTFOUND"));
    });

    it("pings at start and then every 24 hours until stopped", () => {
        jest.useFakeTimers();
        try {
            mockedAxios.post.mockResolvedValue({status: 200});
            const {ping} = make();
            ping.start();
            expect(mockedAxios.post).toHaveBeenCalledTimes(1);
            jest.advanceTimersByTime(24 * 60 * 60 * 1000);
            expect(mockedAxios.post).toHaveBeenCalledTimes(2);
            ping.stop();
            jest.advanceTimersByTime(48 * 60 * 60 * 1000);
            expect(mockedAxios.post).toHaveBeenCalledTimes(2);
        } finally {
            jest.useRealTimers();
        }
    });
});
