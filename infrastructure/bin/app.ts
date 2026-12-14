#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { GufranAiStack } from "../lib/gufran-ai-stack";
import { PortfolioObservabilityStack } from "../lib/observability-stack";

const app = new cdk.App();
const stage = app.node.tryGetContext("stage") || process.env.DEPLOY_STAGE || "prod";
const stackName = stage === "prod" ? "GufranAiStack" : `GufranAiStack-${stage}`;
const obsStackName =
  stage === "prod" ? "PortfolioObservabilityStack" : `PortfolioObservabilityStack-${stage}`;

new GufranAiStack(app, stackName, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || "ap-south-1",
  },
  stage,
});

new PortfolioObservabilityStack(app, obsStackName, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || "ap-south-1",
  },
  stage,
  alertEmail: app.node.tryGetContext("alertEmail") || process.env.ALERT_EMAIL,
});
