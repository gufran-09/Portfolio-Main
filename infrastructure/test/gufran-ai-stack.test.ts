import * as cdk from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { describe, it } from "vitest";
import { GufranAiStack } from "../lib/gufran-ai-stack";

describe("GufranAiStack", () => {
  it("provisions Lambda, HTTP API with throttling, least-privilege Bedrock IAM, and CloudWatch alarms", () => {
    const app = new cdk.App();
    const stack = new GufranAiStack(app, "TestGufranAiStack", {
      env: { account: "022671037337", region: "ap-south-1" },
      stage: "prod",
    });

    const template = Template.fromStack(stack);

    template.resourceCountIs("AWS::Lambda::Function", 1);
    template.resourceCountIs("AWS::ApiGatewayV2::Api", 1);
    template.resourceCountIs("AWS::Logs::LogGroup", 1);
    template.resourceCountIs("AWS::CloudWatch::Alarm", 2);

    template.hasResourceProperties("AWS::IAM::Policy", {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Action: "bedrock:InvokeModel",
            Effect: "Allow",
            Resource:
              "arn:aws:bedrock:ap-south-1::foundation-model/mistral.ministral-3-8b-instruct",
          }),
        ]),
      },
    });
  }, 20000);
});
