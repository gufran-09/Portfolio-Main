# CloudWatch Dashboard: `Gufran-Portfolio-Production-Monitoring`

Defined in [observability-stack.ts](../../infrastructure/lib/observability-stack.ts).

## Sections

1. **Application Health (`AWS/AmplifyHosting`)**
   - `4xxErrors`, `5xxErrors`, HTTP Error Rate (%) via metric math `IF(requests > 20, ((e4xx + e5xx) / requests) * 100, 0)`, and origin TTFB `Latency`.
2. **Website Traffic (`AWS/AmplifyHosting`)**
   - `Requests`, `BytesDownloaded`, `BytesUploaded`.
   - Note: HTTP request counts measure CDN/origin requests, not unique human visitors.
3. **Frontend Performance & Errors (`AWS/RUM`)**
   - Core Web Vitals (`WebVitalsLargestContentfulPaint`, `WebVitalsFirstContentfulPaint`, `WebVitalsCumulativeLayoutShift` at `p75`) and `JsErrorCount` / `Http4xxErrorCount`.
4. **Backend & API Health (`AWS/ApiGateway` & `AWS/Lambda`)**
   - API Gateway `Count`, `4xx`, `5xx`, `Latency` (`p95`), plus Lambda `Duration` (`p95`).
5. **Chatbot Monitoring (`GufranAi/Chatbot` & `AWS/Lambda`)**
   - `Invocations`, `Errors`, `Throttles`, `ChatbotBedrockErrors`, and `ChatbotThrottles` derived from structured JSON log metric filters.
6. **Deployment Health**
   - Single-value snapshot of `Requests`, `5xxErrors`, and `Latency` alongside post-deployment error trends. Amplify deployment status events originate from Amplify Console / EventBridge.
