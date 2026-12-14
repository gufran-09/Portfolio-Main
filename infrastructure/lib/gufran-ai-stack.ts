import fs from "node:fs";
import path from "node:path";
import * as cdk from "aws-cdk-lib";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as apigwv2Integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as logs from "aws-cdk-lib/aws-logs";
import { Construct } from "constructs";
import { buildSync } from "esbuild";

export interface GufranAiStackProps extends cdk.StackProps {
  stage?: string;
  bedrockModelId?: string;
}

export class GufranAiStack extends cdk.Stack {
  public readonly apiUrl: string;

  constructor(scope: Construct, id: string, props: GufranAiStackProps = {}) {
    super(scope, id, props);

    const stage = props.stage || "prod";
    const modelId = props.bedrockModelId || "mistral.ministral-3-8b-instruct";
    const repoRoot = path.resolve(__dirname, "../..");
    const knowledgeSrc = path.join(repoRoot, "gufran-ai-knowledge-base", "knowledge-base");
    const backendEntry = path.join(repoRoot, "gufran-ai-backend", "src", "api", "chat.ts");

    const logGroup = new logs.LogGroup(this, "GufranAiLogGroup", {
      logGroupName: `/aws/lambda/gufran-ai-${stage}`,
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const chatFn = new lambda.Function(this, "GufranAiChatFunction", {
      functionName: `gufran-ai-chat-${stage}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: "index.handler",
      memorySize: 512,
      timeout: cdk.Duration.seconds(25),
      logGroup,
      code: lambda.Code.fromAsset(path.join(repoRoot, "gufran-ai-backend"), {
        bundling: {
          image: lambda.Runtime.NODEJS_22_X.bundlingImage,
          local: {
            tryBundle(outputDir: string): boolean {
              buildSync({
                entryPoints: [backendEntry],
                bundle: true,
                minify: true,
                platform: "node",
                target: "node22",
                external: ["@aws-sdk/*"],
                outfile: path.join(outputDir, "index.js"),
              });
              if (fs.existsSync(knowledgeSrc)) {
                fs.cpSync(knowledgeSrc, path.join(outputDir, "knowledge"), {
                  recursive: true,
                });
              }
              return true;
            },
          },
        },
      }),
      environment: {
        BEDROCK_REGION: this.region,
        BEDROCK_MODEL_ID: modelId,
        BEDROCK_MAX_TOKENS: "450",
        BEDROCK_TEMPERATURE: "0.35",
        BEDROCK_TIMEOUT_MS: "18000",
        MAX_MESSAGE_LENGTH: "1000",
        MAX_HISTORY_TURNS: "8",
        ALLOWED_ORIGINS:
          "https://gufranahmed.com,https://www.gufranahmed.com,http://localhost:3000,http://localhost:3001",
      },
    });

    // Least-privilege IAM policy for Amazon Bedrock invocation
    chatFn.addToRolePolicy(
      new iam.PolicyStatement({
        sid: "InvokeBedrockMinistralModel",
        effect: iam.Effect.ALLOW,
        actions: ["bedrock:InvokeModel"],
        resources: [
          `arn:aws:bedrock:${this.region}::foundation-model/${modelId}`,
        ],
      })
    );

    const httpApi = new apigwv2.HttpApi(this, "GufranAiHttpApi", {
      apiName: `gufran-ai-api-${stage}`,
      corsPreflight: {
        allowOrigins: [
          "https://gufranahmed.com",
          "https://www.gufranahmed.com",
          "http://localhost:3000",
          "http://localhost:3001",
        ],
        allowMethods: [
          apigwv2.CorsHttpMethod.GET,
          apigwv2.CorsHttpMethod.POST,
          apigwv2.CorsHttpMethod.OPTIONS,
        ],
        allowHeaders: ["Content-Type", "Authorization"],
        maxAge: cdk.Duration.hours(12),
      },
    });

    const integration = new apigwv2Integrations.HttpLambdaIntegration(
      "GufranAiIntegration",
      chatFn
    );

    httpApi.addRoutes({
      path: "/chat",
      methods: [apigwv2.HttpMethod.POST],
      integration,
    });

    httpApi.addRoutes({
      path: "/health",
      methods: [apigwv2.HttpMethod.GET],
      integration,
    });

    // Apply API Gateway throttling on the default stage
    const defaultStage = httpApi.defaultStage?.node.defaultChild as
      | apigwv2.CfnStage
      | undefined;
    if (defaultStage) {
      defaultStage.defaultRouteSettings = {
        throttlingBurstLimit: 20,
        throttlingRateLimit: 10,
      };
    }

    // CloudWatch alarms for operational visibility
    new cloudwatch.Alarm(this, "GufranAiLambdaErrorsAlarm", {
      alarmName: `gufran-ai-lambda-errors-${stage}`,
      metric: chatFn.metricErrors({ period: cdk.Duration.minutes(5) }),
      threshold: 3,
      evaluationPeriods: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    new cloudwatch.Alarm(this, "GufranAiApi5xxAlarm", {
      alarmName: `gufran-ai-api-5xx-${stage}`,
      metric: httpApi.metricServerError({ period: cdk.Duration.minutes(5) }),
      threshold: 3,
      evaluationPeriods: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    this.apiUrl = httpApi.apiEndpoint;

    new cdk.CfnOutput(this, "GufranAiApiUrl", {
      value: this.apiUrl,
      description: "Set as REACT_APP_GUFRAN_AI_API_URL in AWS Amplify",
    });
  }
}
