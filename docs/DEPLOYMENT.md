# Deployment & Rollback

## Frontend (AWS Amplify)
- Build configuration lives in `amplify.yml` (`yarn install`, `yarn build`, artifact `build/`).
- In **Amplify Console → Environment variables**, set:
  - `REACT_APP_GUFRAN_AI_API_URL` = `GufranAiApiUrl` output from `GufranAiStack`.

## Backend (AWS CDK — `ap-south-1`)
1. Bootstrap once per account/region (requires explicit approval):
   ```powershell
   $env:AWS_PROFILE="gufran-dev"
   $env:AWS_REGION="ap-south-1"
   cdk bootstrap aws://022671037337/ap-south-1
   ```
2. Deploy:
   ```powershell
   cd infrastructure
   npx cdk deploy --context stage=prod
   ```
3. **CI/CD**: `.github/workflows/deploy-gufran-ai.yml` runs backend + CDK tests and `cdk synth` on PRs, and deploys via GitHub OIDC (`AWS_CDK_DEPLOY_ROLE_ARN`) on manual `workflow_dispatch`.

## Rollback
- **Backend**: Re-deploy the previous commit via `npx cdk deploy` or revert the Lambda alias/CloudFormation changeset in AWS CloudFormation (`GufranAiStack`).
- **Frontend**: Use Amplify Console **Redeploy this version** on the last known-good build.
