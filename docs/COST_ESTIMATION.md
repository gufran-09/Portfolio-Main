# Cost Estimation (Low-Traffic Portfolio in `ap-south-1`)

- **AWS Lambda (512 MB)**: 1M free requests + 400,000 GB-seconds/month → **\$0.00/month** under typical portfolio traffic.
- **API Gateway HTTP API**: \$1.00 per million requests → **< \$0.05/month**.
- **Amazon Bedrock (`mistral.ministral-3-8b-instruct` On-Demand)**: Pay-per-token only (no provisioned throughput), capped at `450` output tokens and `2200` approx context tokens per request → typically **pennies per month** (verify exact `ap-south-1` per-1K token rates in the AWS Bedrock Pricing console).
- **CloudWatch Logs & Alarms**: 5 GB log ingestion free tier + 10 free alarms → **\$0.00–\$0.50/month** with 14-day log retention.
- **Recommendation**: Set a \$5/month AWS Budget alert in Billing & Cost Management before public launch.
