const DEFAULT_RUM_REGION = "ap-south-1";
const DEFAULT_SAMPLE_RATE = 0.2;

export function sanitizeRumUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl, window.location.origin);
        return `${parsed.origin}${parsed.pathname}`;
    } catch {
        return "/";
    }
}

export function buildRumConfig(env = process.env) {
    const applicationId = (env.REACT_APP_CW_RUM_APP_ID || "").trim();
    const identityPoolId = (env.REACT_APP_CW_RUM_IDENTITY_POOL_ID || "").trim();

    if (!applicationId || !identityPoolId) {
        return null;
    }

    const region = (env.REACT_APP_CW_RUM_REGION || DEFAULT_RUM_REGION).trim();
    const parsedRate = Number(env.REACT_APP_CW_RUM_SAMPLE_RATE);
    const sessionSampleRate =
        Number.isFinite(parsedRate) && parsedRate > 0 && parsedRate <= 1
            ? parsedRate
            : DEFAULT_SAMPLE_RATE;

    return {
        applicationId,
        applicationVersion: (env.REACT_APP_VERSION || "1.0.0").trim(),
        region,
        config: {
            sessionSampleRate,
            identityPoolId,
            endpoint: `https://dataplane.rum.${region}.amazonaws.com`,
            telemetries: ["performance", "errors", "http"],
            allowCookies: false,
            enableXRay: false,
            disableAutoPageView: false,
            recordResourceUrl: false,
            pageIdFormat: "PATH",
        },
    };
}

export function initCloudWatchRum(env = process.env) {
    if (typeof window === "undefined" || typeof document === "undefined") {
        return false;
    }

    const rumSettings = buildRumConfig(env);
    if (!rumSettings) {
        return false;
    }

    if (window.__cwRumInitialized) {
        return true;
    }
    window.__cwRumInitialized = true;

    const { applicationId, applicationVersion, region, config } = rumSettings;

    // Official lightweight CloudWatch RUM async loader (no-op if blocked by adblockers)
    ((n, i, v, r, s, c, x, z) => {
        x = window.AwsRumClient = { q: [], n, i, v, r, c };
        window[n] = function (c2, p) {
            x.q.push({ c: c2, p });
        };
        z = document.createElement("script");
        z.async = true;
        z.src = s;
        document.head.insertBefore(z, document.head.getElementsByTagName("script")[0] || null);
    })(
        "cwr",
        applicationId,
        applicationVersion,
        region,
        "https://client.rum.us-east-1.amazonaws.com/1.19.0/cwr.js",
        config
    );

    return true;
}
