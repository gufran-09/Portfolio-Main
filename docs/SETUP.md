# Local Setup

## 1. Prerequisites
- Node.js 20+ (`v26.12.1` verified) and Yarn `1.22.22`
- AWS CLI v2 (`aws-cli/2.40.4`) and AWS CDK (`2.1150.0`)

## 2. Configure Non-Root AWS IAM Identity Center Profile (`gufran-dev`)
```powershell
aws configure sso --profile gufran-dev
# Set SSO region & default CLI region to ap-south-1
aws sso login --profile gufran-dev
aws sts get-caller-identity --profile gufran-dev
```

## 3. Frontend
```powershell
yarn install
yarn start
```
Set `REACT_APP_GUFRAN_AI_API_URL` in `.env.local` (or Amplify Console) after deploying `GufranAiStack`.

## 4. Backend & CDK
```powershell
cd gufran-ai-backend && npm install && npm test
cd ..\infrastructure && npm install && npm test
```
