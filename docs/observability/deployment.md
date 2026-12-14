# Deployment Guide (`PortfolioObservabilityStack`)

> **Important**: Review [cost-estimation.md](./cost-estimation.md) before deploying. Do not deploy without explicit approval.

## 1. Synthesize & Validate Locally

```powershell
cd d:\PROJECTS\PORTFOLIO\FINAL\infrastructure
npm run typecheck
npm test
$env:CDK_DEFAULT_REGION="ap-south-1"
$env:AWS_REGION="ap-south-1"
npx cdk synth PortfolioObservabilityStack
```

## 2. Deploy Observability Stack (After Approval)

```powershell
cd d:\PROJECTS\PORTFOLIO\FINAL\infrastructure
$env:CDK_DEFAULT_REGION="ap-south-1"
$env:AWS_REGION="ap-south-1"
npx cdk deploy PortfolioObservabilityStack -c alertEmail=your-email@example.com --require-approval never
```

## 3. Enable Frontend CloudWatch RUM in AWS Amplify

From the CDK outputs (`RumAppMonitorName`, `RumIdentityPoolId`), retrieve the AppMonitor ID via AWS CLI (`aws rum get-app-monitor --name gufran-portfolio-rum-prod --region ap-south-1`) and set these environment variables on Amplify branch `main` (`d29q77wsjkucc`):

- `REACT_APP_CW_RUM_APP_ID`: `<AppMonitor Id>`
- `REACT_APP_CW_RUM_IDENTITY_POOL_ID`: `<RumIdentityPoolId output>`
- `REACT_APP_CW_RUM_REGION`: `ap-south-1`
- `REACT_APP_CW_RUM_SAMPLE_RATE`: `0.2`

Then trigger an Amplify rebuild (`aws amplify start-job --app-id d29q77wsjkucc --branch-name main --region ap-south-1 --job-type RELEASE`).

## 4. Confirm SNS Email Subscription

Check your email inbox for `"AWS Notification - Subscription Confirmation"` and click **Confirm subscription**.
