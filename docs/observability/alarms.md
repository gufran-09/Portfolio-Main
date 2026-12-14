# Alarms and Notifications

All alarms publish to SNS topic `portfolio-alerts-prod` and use `TreatMissingData: NOT_BREACHING` to avoid false alarms during low-traffic periods.

| Alarm Name | Metric / Expression | Threshold | Evaluation | Purpose |
|---|---|---|---|---|
| `portfolio-amplify-5xx-high-prod` | `AWS/AmplifyHosting` `5xxErrors` | `> 5` in 5m | 1 period | Origin/hosting server failures |
| `portfolio-amplify-4xx-rate-high-prod` | `IF(requests > 20, (e4xx / requests) * 100, 0)` | `> 15%` | 3 × 5m | Broken routes/assets or abnormal 4xx spike |
| `portfolio-amplify-latency-high-prod` | `AWS/AmplifyHosting` `Latency` avg | `> 2000ms` | 3 × 5m | Slow TTFB |
| `portfolio-rum-js-errors-high-prod` | `AWS/RUM` `JsErrorCount` | `> 10` in 15m | 1 period | Client-side JS exception spike |
| `portfolio-chatbot-bedrock-errors-prod` | `GufranAi/Chatbot` `ChatbotBedrockErrors` | `>= 3` in 5m | 1 period | Bedrock inference/provider errors |
| `portfolio-lambda-throttles-prod` | `AWS/Lambda` `Throttles` | `>= 1` in 5m | 1 period | Lambda concurrency throttling |

## Email Subscription Setup (Manual Step)

If `alertEmail` is not passed at CDK deploy time, subscribe your email manually in AWS Console (`SNS -> Topics -> portfolio-alerts-prod -> Create subscription -> Email`) and click the confirmation link in your inbox.
