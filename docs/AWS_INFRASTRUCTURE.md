# AWS Infrastructure (`GufranAiStack`)

Defined in `infrastructure/lib/gufran-ai-stack.ts` for `ap-south-1`:
- **AWS Lambda (`gufran-ai-chat-prod`)**: Node.js 22, 512 MB RAM, 25s timeout, `esbuild` bundle + `knowledge/` assets.
- **API Gateway HTTP API (`gufran-ai-api-prod`)**: `POST /chat` and `GET /health`, strict CORS (`https://gufranahmed.com`, `https://www.gufranahmed.com`, localhost dev), default stage throttling (`10` req/s, `20` burst).
- **IAM Role**: Least-privilege `bedrock:InvokeModel` on `arn:aws:bedrock:ap-south-1::foundation-model/mistral.ministral-3-8b-instruct`.
- **CloudWatch**: `/aws/lambda/gufran-ai-prod` log group (14-day retention) + alarms `gufran-ai-lambda-errors-prod` and `gufran-ai-api-5xx-prod` (`threshold: 3` in 5 minutes).
- **No Unnecessary Compute/DB**: Zero EC2, RDS, DynamoDB, OpenSearch, or provisioned Bedrock throughput.
