import { buildRumConfig, initCloudWatchRum, sanitizeRumUrl } from "../rum.js";

describe("CloudWatch RUM loader", () => {
    beforeEach(() => {
        delete window.__cwRumInitialized;
        delete window.AwsRumClient;
        delete window.cwr;
    });

    test("returns null config and skips script injection when env vars are unset", () => {
        expect(buildRumConfig({})).toBeNull();
        expect(initCloudWatchRum({})).toBe(false);
        expect(window.AwsRumClient).toBeUndefined();
    });

    test("builds privacy-safe RUM config with cookies and X-Ray disabled", () => {
        const settings = buildRumConfig({
            REACT_APP_CW_RUM_APP_ID: "app-123",
            REACT_APP_CW_RUM_IDENTITY_POOL_ID: "ap-south-1:pool-123",
            REACT_APP_CW_RUM_SAMPLE_RATE: "0.25",
        });

        expect(settings).not.toBeNull();
        expect(settings.region).toBe("ap-south-1");
        expect(settings.config.sessionSampleRate).toBe(0.25);
        expect(settings.config.allowCookies).toBe(false);
        expect(settings.config.enableXRay).toBe(false);
        expect(settings.config.telemetries).toEqual(["performance", "errors", "http"]);
    });

    test("strips query parameters in sanitizeRumUrl", () => {
        expect(sanitizeRumUrl("https://gufranahmed.com/projects/aegis-risk?token=secret")).toBe(
            "https://gufranahmed.com/projects/aegis-risk"
        );
    });
});
