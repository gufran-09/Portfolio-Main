# CloudWatch Real User Monitoring (RUM)

Implemented via `PortfolioObservabilityStack` (`gufran-portfolio-rum-prod`) and [src/lib/rum.js](../../src/lib/rum.js).

## Configuration & Privacy Guardrails

- **Sample Rate**: `20%` (`0.2`, configurable via `REACT_APP_CW_RUM_SAMPLE_RATE`).
- **Telemetries**: `["performance", "errors", "http"]` (LCP, FCP, CLS, page load, JS exceptions, unhandled rejections, failed HTTP calls).
- **Privacy Controls**:
  - `allowCookies: false` (no tracking cookies).
  - `enableXRay: false` (avoids X-Ray trace charges).
  - `recordResourceUrl: false` and `pageIdFormat: "PATH"` (strips query strings; never captures form inputs, chatbot messages, or tokens).
  - Env-gated: does nothing unless `REACT_APP_CW_RUM_APP_ID` and `REACT_APP_CW_RUM_IDENTITY_POOL_ID` are set in AWS Amplify.
- **Cost Control**: `cwLogEnabled: false` so RUM events do not duplicate into paid CloudWatch Logs storage.
