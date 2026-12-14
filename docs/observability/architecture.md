# Observability Architecture

## Topology

```text
Visitor Browser (gufranahmed.com)
   │
   ├── Static Assets / SPA ──► AWS Amplify Hosting (d29q77wsjkucc, ap-south-1)
   │                              └── Vended Metrics: AWS/AmplifyHosting
   │
   ├── Real User Telemetry ───► CloudWatch RUM (gufran-portfolio-rum-prod)
   │   (20% sampled, no cookies)   └── Cognito Unauthenticated Pool (rum:PutRumEvents only)
   │
   └── Chatbot Requests ──────► API Gateway HTTP API (9fvbn72go9)
                                   └── AWS Lambda (gufran-ai-chat-prod)
                                          ├── Amazon Bedrock (ministral-3-8b-instruct)
                                          └── CloudWatch Logs (/aws/lambda/gufran-ai-prod, 14d)
                                                 └── Metric Filters (GufranAi/Chatbot)

All Metrics & Alarms ──► Dashboard: Gufran-Portfolio-Production-Monitoring
                     └── SNS Topic: portfolio-alerts-prod ──► Email Alert
```

## Architectural Boundaries

- **Static React SPA**: Console logs in a visitor's browser do not go to CloudWatch Logs; browser-side errors, Web Vitals, and failed HTTP requests are captured by **CloudWatch RUM**.
- **Serverless Backend**: Only `gufran-ai-chat-prod` emits server-side JSON logs into `/aws/lambda/gufran-ai-prod`.
- **Amplify SSR**: Not used; no Amplify SSR log groups are created.
