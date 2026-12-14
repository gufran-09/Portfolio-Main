import * as cdk from "aws-cdk-lib";
import * as budgets from "aws-cdk-lib/aws-budgets";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cwActions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as iam from "aws-cdk-lib/aws-iam";
import * as logs from "aws-cdk-lib/aws-logs";
import * as rum from "aws-cdk-lib/aws-rum";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import { Construct } from "constructs";

export interface PortfolioObservabilityStackProps extends cdk.StackProps {
  stage?: string;
  amplifyAppId?: string;
  domainName?: string;
  apiId?: string;
  lambdaFunctionName?: string;
  lambdaLogGroupName?: string;
  rumSampleRate?: number;
  monthlyBudgetUsd?: number;
  alertEmail?: string;
}

export class PortfolioObservabilityStack extends cdk.Stack {
  public readonly alertsTopic: sns.Topic;
  public readonly dashboard: cloudwatch.Dashboard;
  public readonly rumAppMonitor: rum.CfnAppMonitor;

  constructor(
    scope: Construct,
    id: string,
    props: PortfolioObservabilityStackProps = {}
  ) {
    super(scope, id, props);

    const stage = props.stage || "prod";
    const amplifyAppId = props.amplifyAppId || "d29q77wsjkucc";
    const domainName = props.domainName || "www.gufranahmed.com";
    const apiId = props.apiId || "9fvbn72go9";
    const lambdaFunctionName = props.lambdaFunctionName || "gufran-ai-chat-prod";
    const lambdaLogGroupName = props.lambdaLogGroupName || "/aws/lambda/gufran-ai-prod";
    const rumSampleRate = props.rumSampleRate ?? 0.2;
    const monthlyBudgetUsd = props.monthlyBudgetUsd ?? 5;

    // 1. Central SNS Alerts Topic
    this.alertsTopic = new sns.Topic(this, "PortfolioAlertsTopic", {
      topicName: `portfolio-alerts-${stage}`,
      displayName: "Gufran Portfolio Production Alerts",
    });

    this.alertsTopic.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: "AllowCloudWatchAlarmsPublish",
        principals: [new iam.ServicePrincipal("cloudwatch.amazonaws.com")],
        actions: ["sns:Publish"],
        resources: [this.alertsTopic.topicArn],
      })
    );

    if (props.alertEmail) {
      this.alertsTopic.addSubscription(
        new snsSubscriptions.EmailSubscription(props.alertEmail)
      );
    }

    const snsAction = new cwActions.SnsAction(this.alertsTopic);

    // 2. CloudWatch RUM (Cognito Unauthenticated Identity Pool + Least-Privilege Role + AppMonitor)
    const rumIdentityPool = new cognito.CfnIdentityPool(this, "RumIdentityPool", {
      identityPoolName: `gufran_portfolio_rum_${stage}`,
      allowUnauthenticatedIdentities: true,
    });

    const rumAppMonitorName = `gufran-portfolio-rum-${stage}`;
    const rumGuestRole = new iam.Role(this, "RumGuestRole", {
      assumedBy: new iam.FederatedPrincipal(
        "cognito-identity.amazonaws.com",
        {
          StringEquals: {
            "cognito-identity.amazonaws.com:aud": rumIdentityPool.ref,
          },
          "ForAnyValue:StringLike": {
            "cognito-identity.amazonaws.com:amr": "unauthenticated",
          },
        },
        "sts:AssumeRoleWithWebIdentity"
      ),
    });

    rumGuestRole.addToPolicy(
      new iam.PolicyStatement({
        sid: "AllowPutRumEventsOnly",
        effect: iam.Effect.ALLOW,
        actions: ["rum:PutRumEvents"],
        resources: [
          `arn:aws:rum:${this.region}:${this.account}:appmonitor/${rumAppMonitorName}`,
        ],
      })
    );

    new cognito.CfnIdentityPoolRoleAttachment(this, "RumIdentityPoolRoles", {
      identityPoolId: rumIdentityPool.ref,
      roles: {
        unauthenticated: rumGuestRole.roleArn,
      },
    });

    this.rumAppMonitor = new rum.CfnAppMonitor(this, "PortfolioRumAppMonitor", {
      name: rumAppMonitorName,
      domain: domainName,
      cwLogEnabled: false,
      appMonitorConfiguration: {
        allowCookies: false,
        enableXRay: false,
        sessionSampleRate: rumSampleRate,
        telemetries: ["performance", "errors", "http"],
        identityPoolId: rumIdentityPool.ref,
        guestRoleArn: rumGuestRole.roleArn,
      },
    });

    // 3. Log Group Metric Filters on existing Gufran AI Lambda Log Group
    const aiLogGroup = logs.LogGroup.fromLogGroupName(
      this,
      "GufranAiLogGroupRef",
      lambdaLogGroupName
    );

    const bedrockErrorsFilter = new logs.MetricFilter(
      this,
      "ChatbotBedrockErrorsFilter",
      {
        logGroup: aiLogGroup,
        metricNamespace: "GufranAi/Chatbot",
        metricName: "ChatbotBedrockErrors",
        filterPattern: logs.FilterPattern.stringValue(
          "$.event",
          "=",
          "gufran_ai_bedrock_error"
        ),
        metricValue: "1",
        defaultValue: 0,
      }
    );

    const chatbotThrottlesFilter = new logs.MetricFilter(
      this,
      "ChatbotThrottlesFilter",
      {
        logGroup: aiLogGroup,
        metricNamespace: "GufranAi/Chatbot",
        metricName: "ChatbotThrottles",
        filterPattern: logs.FilterPattern.all(
          logs.FilterPattern.stringValue("$.event", "=", "gufran_ai_bedrock_error"),
          logs.FilterPattern.stringValue("$.code", "=", "THROTTLED")
        ),
        metricValue: "1",
        defaultValue: 0,
      }
    );

    // 4. Amplify, API Gateway, Lambda & RUM Metrics
    const amplifyRequests = new cloudwatch.Metric({
      namespace: "AWS/AmplifyHosting",
      metricName: "Requests",
      dimensionsMap: { App: amplifyAppId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const amplify4xx = new cloudwatch.Metric({
      namespace: "AWS/AmplifyHosting",
      metricName: "4xxErrors",
      dimensionsMap: { App: amplifyAppId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const amplify5xx = new cloudwatch.Metric({
      namespace: "AWS/AmplifyHosting",
      metricName: "5xxErrors",
      dimensionsMap: { App: amplifyAppId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const amplifyLatency = new cloudwatch.Metric({
      namespace: "AWS/AmplifyHosting",
      metricName: "Latency",
      dimensionsMap: { App: amplifyAppId },
      statistic: "Average",
      period: cdk.Duration.minutes(5),
    });

    const amplifyBytesDownloaded = new cloudwatch.Metric({
      namespace: "AWS/AmplifyHosting",
      metricName: "BytesDownloaded",
      dimensionsMap: { App: amplifyAppId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const amplifyBytesUploaded = new cloudwatch.Metric({
      namespace: "AWS/AmplifyHosting",
      metricName: "BytesUploaded",
      dimensionsMap: { App: amplifyAppId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const amplifyErrorRateMath = new cloudwatch.MathExpression({
      expression: "IF(requests > 20, ((e4xx + e5xx) / requests) * 100, 0)",
      usingMetrics: {
        requests: amplifyRequests,
        e4xx: amplify4xx,
        e5xx: amplify5xx,
      },
      label: "HTTP Error Rate (%)",
      period: cdk.Duration.minutes(5),
    });

    const amplify4xxRateMath = new cloudwatch.MathExpression({
      expression: "IF(requests > 20, (e4xx / requests) * 100, 0)",
      usingMetrics: {
        requests: amplifyRequests,
        e4xx: amplify4xx,
      },
      label: "4xx Error Rate (%)",
      period: cdk.Duration.minutes(5),
    });

    const rumJsErrors = new cloudwatch.Metric({
      namespace: "AWS/RUM",
      metricName: "JsErrorCount",
      dimensionsMap: { application_name: rumAppMonitorName },
      statistic: "Sum",
      period: cdk.Duration.minutes(15),
    });

    const rumHttpErrors = new cloudwatch.Metric({
      namespace: "AWS/RUM",
      metricName: "Http4xxErrorCount",
      dimensionsMap: { application_name: rumAppMonitorName },
      statistic: "Sum",
      period: cdk.Duration.minutes(15),
    });

    const rumLcp = new cloudwatch.Metric({
      namespace: "AWS/RUM",
      metricName: "WebVitalsLargestContentfulPaint",
      dimensionsMap: { application_name: rumAppMonitorName },
      statistic: "p75",
      period: cdk.Duration.minutes(15),
    });

    const rumFcp = new cloudwatch.Metric({
      namespace: "AWS/RUM",
      metricName: "WebVitalsFirstContentfulPaint",
      dimensionsMap: { application_name: rumAppMonitorName },
      statistic: "p75",
      period: cdk.Duration.minutes(15),
    });

    const rumCls = new cloudwatch.Metric({
      namespace: "AWS/RUM",
      metricName: "WebVitalsCumulativeLayoutShift",
      dimensionsMap: { application_name: rumAppMonitorName },
      statistic: "p75",
      period: cdk.Duration.minutes(15),
    });

    const apiRequests = new cloudwatch.Metric({
      namespace: "AWS/ApiGateway",
      metricName: "Count",
      dimensionsMap: { ApiId: apiId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const apiLatency = new cloudwatch.Metric({
      namespace: "AWS/ApiGateway",
      metricName: "Latency",
      dimensionsMap: { ApiId: apiId },
      statistic: "p95",
      period: cdk.Duration.minutes(5),
    });

    const api5xx = new cloudwatch.Metric({
      namespace: "AWS/ApiGateway",
      metricName: "5xx",
      dimensionsMap: { ApiId: apiId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const api4xx = new cloudwatch.Metric({
      namespace: "AWS/ApiGateway",
      metricName: "4xx",
      dimensionsMap: { ApiId: apiId },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const lambdaInvocations = new cloudwatch.Metric({
      namespace: "AWS/Lambda",
      metricName: "Invocations",
      dimensionsMap: { FunctionName: lambdaFunctionName },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const lambdaErrors = new cloudwatch.Metric({
      namespace: "AWS/Lambda",
      metricName: "Errors",
      dimensionsMap: { FunctionName: lambdaFunctionName },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const lambdaDuration = new cloudwatch.Metric({
      namespace: "AWS/Lambda",
      metricName: "Duration",
      dimensionsMap: { FunctionName: lambdaFunctionName },
      statistic: "p95",
      period: cdk.Duration.minutes(5),
    });

    const lambdaThrottles = new cloudwatch.Metric({
      namespace: "AWS/Lambda",
      metricName: "Throttles",
      dimensionsMap: { FunctionName: lambdaFunctionName },
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const chatbotBedrockErrorsMetric = bedrockErrorsFilter.metric({
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    const chatbotThrottlesMetric = chatbotThrottlesFilter.metric({
      statistic: "Sum",
      period: cdk.Duration.minutes(5),
    });

    // 5. Central CloudWatch Dashboard: Gufran-Portfolio-Production-Monitoring
    this.dashboard = new cloudwatch.Dashboard(this, "PortfolioDashboard", {
      dashboardName: "Gufran-Portfolio-Production-Monitoring",
    });

    this.dashboard.addWidgets(
      new cloudwatch.TextWidget({
        markdown:
          "## 1. Application Health (`AWS/AmplifyHosting`)\nInfrastructure HTTP availability, error rate, and origin TTFB latency for `gufranahmed.com`.",
        width: 24,
        height: 2,
      }),
      new cloudwatch.GraphWidget({
        title: "Amplify HTTP Errors (4xx & 5xx) & Error Rate",
        left: [amplify4xx, amplify5xx],
        right: [amplifyErrorRateMath],
        width: 12,
        height: 6,
      }),
      new cloudwatch.GraphWidget({
        title: "Amplify Origin Latency (TTFB ms)",
        left: [amplifyLatency],
        width: 12,
        height: 6,
      }),

      new cloudwatch.TextWidget({
        markdown:
          "## 2. Website Traffic\nCDN/Hosting HTTP request volume and bandwidth transfer (infrastructure telemetry, distinct from unique visitor analytics).",
        width: 24,
        height: 2,
      }),
      new cloudwatch.GraphWidget({
        title: "Total Viewer Requests",
        left: [amplifyRequests],
        width: 12,
        height: 6,
      }),
      new cloudwatch.GraphWidget({
        title: "Data Transfer (Bytes Downloaded / Uploaded)",
        left: [amplifyBytesDownloaded, amplifyBytesUploaded],
        width: 12,
        height: 6,
      }),

      new cloudwatch.TextWidget({
        markdown:
          "## 3. Frontend Performance & Errors (`AWS/RUM`)\nReal-user Web Vitals (p75) and client-side JS/HTTP errors.",
        width: 24,
        height: 2,
      }),
      new cloudwatch.GraphWidget({
        title: "Core Web Vitals (LCP, FCP p75 ms & CLS)",
        left: [rumLcp, rumFcp],
        right: [rumCls],
        width: 12,
        height: 6,
      }),
      new cloudwatch.GraphWidget({
        title: "Frontend JS & HTTP Errors (RUM)",
        left: [rumJsErrors, rumHttpErrors],
        width: 12,
        height: 6,
      }),

      new cloudwatch.TextWidget({
        markdown:
          "## 4. Backend & API Health (`API Gateway` & `Lambda`)\nHTTP API (`9fvbn72go9`) and `gufran-ai-chat-prod` compute health.",
        width: 24,
        height: 2,
      }),
      new cloudwatch.GraphWidget({
        title: "API Gateway Requests, 4xx & 5xx",
        left: [apiRequests],
        right: [api4xx, api5xx],
        width: 12,
        height: 6,
      }),
      new cloudwatch.GraphWidget({
        title: "API & Lambda p95 Latency (ms)",
        left: [apiLatency, lambdaDuration],
        width: 12,
        height: 6,
      }),

      new cloudwatch.TextWidget({
        markdown:
          "## 5. Chatbot Monitoring (`GufranAi/Chatbot`)\nPrivacy-safe aggregate inference metrics from structured JSON logs (no prompts or PII logged).",
        width: 24,
        height: 2,
      }),
      new cloudwatch.GraphWidget({
        title: "Chatbot Invocations, Errors & Throttles",
        left: [lambdaInvocations, lambdaErrors, lambdaThrottles],
        width: 12,
        height: 6,
      }),
      new cloudwatch.GraphWidget({
        title: "Bedrock Inference Errors & Rate-Limit Throttles",
        left: [chatbotBedrockErrorsMetric, chatbotThrottlesMetric],
        width: 12,
        height: 6,
      }),

      new cloudwatch.TextWidget({
        markdown:
          "## 6. Deployment Health\nAmplify branch `main` (`d29q77wsjkucc`) post-deployment error rate and latency trend. Amplify job events are emitted via Amplify Console / EventBridge.",
        width: 24,
        height: 2,
      }),
      new cloudwatch.SingleValueWidget({
        title: "Current Amplify Health Snapshot",
        metrics: [amplifyRequests, amplify5xx, amplifyLatency],
        width: 24,
        height: 4,
      })
    );

    // 6. CloudWatch Alarms wired to SNS
    const high5xxAlarm = new cloudwatch.Alarm(this, "AmplifyHigh5xxAlarm", {
      alarmName: `portfolio-amplify-5xx-high-${stage}`,
      alarmDescription:
        "Amplify Hosting 5xx errors exceeded 5 in 5 minutes. Check Amplify Hosting status and recent deployments.",
      metric: amplify5xx,
      threshold: 5,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    high5xxAlarm.addAlarmAction(snsAction);

    const high4xxRateAlarm = new cloudwatch.Alarm(this, "AmplifyHigh4xxRateAlarm", {
      alarmName: `portfolio-amplify-4xx-rate-high-${stage}`,
      alarmDescription:
        "Amplify 4xx error rate exceeded 15% (with >20 requests/5m). Check broken links, missing assets, or bot scans.",
      metric: amplify4xxRateMath,
      threshold: 15,
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    high4xxRateAlarm.addAlarmAction(snsAction);

    const highLatencyAlarm = new cloudwatch.Alarm(this, "AmplifyHighLatencyAlarm", {
      alarmName: `portfolio-amplify-latency-high-${stage}`,
      alarmDescription:
        "Amplify Hosting average TTFB latency exceeded 2000ms for 3 consecutive 5-minute periods.",
      metric: amplifyLatency,
      threshold: 2000,
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    highLatencyAlarm.addAlarmAction(snsAction);

    const rumJsErrorsAlarm = new cloudwatch.Alarm(this, "RumJsErrorsAlarm", {
      alarmName: `portfolio-rum-js-errors-high-${stage}`,
      alarmDescription:
        "Frontend JavaScript errors exceeded 10 in 15 minutes via CloudWatch RUM. Inspect stack traces in RUM console.",
      metric: rumJsErrors,
      threshold: 10,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    rumJsErrorsAlarm.addAlarmAction(snsAction);

    const chatbotBedrockAlarm = new cloudwatch.Alarm(
      this,
      "ChatbotBedrockErrorsAlarm",
      {
        alarmName: `portfolio-chatbot-bedrock-errors-${stage}`,
        alarmDescription:
          "Gufran AI Bedrock inference errors reached >= 3 in 5 minutes. Check /aws/lambda/gufran-ai-prod logs.",
        metric: chatbotBedrockErrorsMetric,
        threshold: 3,
        evaluationPeriods: 1,
        comparisonOperator:
          cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      }
    );
    chatbotBedrockAlarm.addAlarmAction(snsAction);

    const lambdaThrottleAlarm = new cloudwatch.Alarm(
      this,
      "ChatbotLambdaThrottlesAlarm",
      {
        alarmName: `portfolio-lambda-throttles-${stage}`,
        alarmDescription:
          "Gufran AI Lambda function experienced throttling. Check concurrency and API Gateway rate limits.",
        metric: lambdaThrottles,
        threshold: 1,
        evaluationPeriods: 1,
        comparisonOperator:
          cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      }
    );
    lambdaThrottleAlarm.addAlarmAction(snsAction);

    // 7. AWS Monthly Spend Budget (Alerts only — does NOT stop resources)
    new budgets.CfnBudget(this, "PortfolioMonthlyBudget", {
      budget: {
        budgetName: `portfolio-monthly-spend-${stage}`,
        budgetType: "COST",
        timeUnit: "MONTHLY",
        budgetLimit: {
          amount: monthlyBudgetUsd,
          unit: "USD",
        },
      },
      notificationsWithSubscribers: [
        {
          notification: {
            notificationType: "ACTUAL",
            comparisonOperator: "GREATER_THAN",
            threshold: 80,
            thresholdType: "PERCENTAGE",
          },
          subscribers: [
            {
              subscriptionType: "SNS",
              address: this.alertsTopic.topicArn,
            },
          ],
        },
        {
          notification: {
            notificationType: "FORECASTED",
            comparisonOperator: "GREATER_THAN",
            threshold: 100,
            thresholdType: "PERCENTAGE",
          },
          subscribers: [
            {
              subscriptionType: "SNS",
              address: this.alertsTopic.topicArn,
            },
          ],
        },
      ],
    });

    new cdk.CfnOutput(this, "AlertsTopicArn", {
      value: this.alertsTopic.topicArn,
    });
    new cdk.CfnOutput(this, "RumAppMonitorName", {
      value: rumAppMonitorName,
    });
    new cdk.CfnOutput(this, "RumIdentityPoolId", {
      value: rumIdentityPool.ref,
    });
    new cdk.CfnOutput(this, "DashboardName", {
      value: "Gufran-Portfolio-Production-Monitoring",
    });
  }
}
