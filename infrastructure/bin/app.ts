#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { GufranAiStack } from "../lib/gufran-ai-stack";

const app = new cdk.App();
const stage = app.node.tryGetContext("stage") || process.env.DEPLOY_STAGE || "prod";
const stackName = stage === "prod" ? "GufranAiStack" : `GufranAiStack-${stage}`;

new GufranAiStack(app, stackName, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || "ap-south-1",
  },
  stage,
});
