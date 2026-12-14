# Monthly Cost Estimation (`ap-south-1` — Mumbai)

All estimates assume personal portfolio traffic (~1,000–5,000 sessions/month) and **do not include free-tier exhaustion** unless noted. Pricing should be confirmed against the AWS Pricing Calculator before deployment.

| Service | Purpose | Free Tier / Included | Expected Usage | Estimated Monthly Cost (USD) |
|---|---|---|---|---|
| **CloudWatch Metrics (`AWS/AmplifyHosting`, `AWS/Lambda`, `AWS/ApiGateway`)** | Hosting, API & Lambda health | Standard AWS vended metrics are free; 10 custom metrics/alarms included in Free Tier | 2 custom metric filters (`GufranAi/Chatbot`) | `$0.00` (within Free Tier; `$0.30/metric` beyond 10) |
| **CloudWatch Dashboard** | `Gufran-Portfolio-Production-Monitoring` | 3 dashboards (up to 50 metrics each) free/month | 1 dashboard (~20 metrics) | `$0.00` (`$3.00/mo` if >3 dashboards) |
| **CloudWatch Alarms** | 6 portfolio alarms + 2 chatbot alarms | 10 standard-resolution alarms free/month | 8 standard alarms total | `$0.00` (`$0.10/alarm` beyond 10) |
| **CloudWatch Logs** | `/aws/lambda/gufran-ai-prod` (14-day retention) | 5 GB ingestion + 5 GB archiving free/month | < 0.1 GB/month | `$0.00` |
| **CloudWatch RUM** | Frontend Web Vitals & JS errors (`20%` sampling) | 100,000 RUM events/month in Free Tier (first 12 mos / regional limits apply; `$1.00` per 100k events after) | ~500 sampled sessions × ~10 events = ~5,000 events/mo | `$0.00 – $0.10` |
| **SNS** | Email alert notifications | 1,000 email deliveries free/month | < 50 emails/month | `$0.00` |
| **AWS Budgets** | `$5/mo` spend alert (`80%` actual, `100%` forecast) | First 2 action-free cost budgets free | 1 budget | `$0.00` |
| **CloudWatch Synthetics** *(Excluded)* | Synthetic browser canary | 100 canary runs/mo Free Tier; `$0.0012/run` after | Not deployed (use free external uptime check instead) | `$0.00` (saved `~$1–$5/mo`) |

**Estimated Total Monthly Cost**: **`~$0.00 – $0.10 / month`** under normal portfolio traffic.

> Note: AWS Budgets (`portfolio-monthly-spend-prod`) sends alerts only; it does **not** automatically stop AWS resources.
