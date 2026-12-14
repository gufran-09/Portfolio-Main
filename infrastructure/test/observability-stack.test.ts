import * as cdk from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";
import { PortfolioObservabilityStack } from "../lib/observability-stack";

describe("PortfolioObservabilityStack", () => {
  it("synthesizes dashboard, RUM app monitor with privacy guardrails, SNS, alarms, metric filters, and budget", () => {
    const app = new cdk.App();
    const stack = new PortfolioObservabilityStack(app, "TestObservabilityStack", {
      env: { account: "123456789012", region: "ap-south-1" },
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties("AWS::CloudWatch::Dashboard", {
      DashboardName: "Gufran-Portfolio-Production-Monitoring",
    });

    template.hasResourceProperties("AWS::RUM::AppMonitor", {
      Name: "gufran-portfolio-rum-prod",
      Domain: "www.gufranahmed.com",
      CwLogEnabled: false,
      AppMonitorConfiguration: {
        AllowCookies: false,
        EnableXRay: false,
        SessionSampleRate: 0.2,
      },
    });

    template.hasResourceProperties("AWS::SNS::Topic", {
      TopicName: "portfolio-alerts-prod",
    });

    template.resourceCountIs("AWS::CloudWatch::Alarm", 6);
    template.resourceCountIs("AWS::Logs::MetricFilter", 2);
    template.resourceCountIs("AWS::Budgets::Budget", 1);
  });
});
