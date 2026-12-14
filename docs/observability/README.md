# Gufran Portfolio — AWS CloudWatch Observability

Production-grade monitoring, logging, alerting, and cost-control architecture for `gufranahmed.com` (`www.gufranahmed.com`), hosted on **AWS Amplify Hosting** (`ap-south-1`) with the **Gufran AI** serverless backend (`API Gateway HTTP API` + `AWS Lambda` + `Amazon Bedrock`).

## Documents

1. [Architecture & Data Flow](./architecture.md)
2. [CloudWatch Dashboard](./cloudwatch-dashboard.md)
3. [Alarms & Notifications](./alarms.md)
4. [Structured Logging Standards](./logging.md)
5. [Real User Monitoring (RUM)](./rum.md)
6. [Monthly Cost Estimation](./cost-estimation.md)
7. [Operations Runbook](./operations-runbook.md)
8. [Deployment Guide](./deployment.md)

## Current Status

- **Already Live in `ap-south-1`**:
  - Amplify Hosting (`d29q77wsjkucc`) publishing `AWS/AmplifyHosting` vended metrics (`Requests`, `BytesDownloaded`, `BytesUploaded`, `4xxErrors`, `5xxErrors`, `Latency`).
  - `GufranAiStack` (`9fvbn72go9` HTTP API + `gufran-ai-chat-prod` Lambda + `/aws/lambda/gufran-ai-prod` log group with 14-day retention + 2 basic Lambda/API alarms).
- **Implemented in Code & IaC (Awaiting Cost Review & Explicit Deploy Approval)**:
  - `PortfolioObservabilityStack` ([observability-stack.ts](../../infrastructure/lib/observability-stack.ts))
  - Frontend env-gated CloudWatch RUM loader ([rum.js](../../src/lib/rum.js))
  - Enriched structured JSON logging in [chat.ts](../../gufran-ai-backend/src/api/chat.ts)
