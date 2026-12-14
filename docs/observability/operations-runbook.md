# Operations Runbook

## 1. Website Unavailable / High HTTP 5xx Errors (`portfolio-amplify-5xx-high-prod`)
1. Check `aws amplify list-jobs --app-id d29q77wsjkucc --branch-name main --region ap-south-1` for recent failed or in-progress builds.
2. Verify DNS (`gufranahmed.com` / `www.gufranahmed.com`) and Amplify custom domain status.
3. Roll back to the last `SUCCEED` job in Amplify Console if a recent deploy introduced a regression.

## 2. High HTTP 4xx Errors (`portfolio-amplify-4xx-rate-high-prod`)
1. Check `AWS/RUM` `Http4xxErrorCount` and browser network tab for missing `/assets/images/*` paths or broken routes.
2. Confirm Amplify's `404-200` SPA rewrite rule (`/<*> -> /index.html`) is intact.

## 3. Slow Page Loading (`portfolio-amplify-latency-high-prod`)
1. Inspect RUM `WebVitalsLargestContentfulPaint` and `WebVitalsFirstContentfulPaint`.
2. Check if newly added uncompressed images in `public/assets/images/` increased payload size.

## 4. JavaScript Exceptions (`portfolio-rum-js-errors-high-prod`)
1. Open **CloudWatch RUM -> `gufran-portfolio-rum-prod` -> Errors** to inspect stack traces, browser, and route.
2. Reproduce locally with `yarn start` and check browser DevTools console.

## 5. Failed API Calls / Chatbot Provider Failures (`portfolio-chatbot-bedrock-errors-prod`)
1. Query `/aws/lambda/gufran-ai-prod` in CloudWatch Logs Insights:
   ```sql
   fields @timestamp, level, event, code, statusCode, durationMs, requestId
   | filter event = "gufran_ai_bedrock_error" or level = "ERROR"
   | sort @timestamp desc
   | limit 25
   ```
2. Check Bedrock model availability (`mistral.ministral-3-8b-instruct` in `ap-south-1`) and Lambda IAM permissions.
3. Verify `REACT_APP_GUFRAN_AI_API_URL` on Amplify `main` matches `https://9fvbn72go9.execute-api.ap-south-1.amazonaws.com`.

## 6. Increased AWS Costs (`portfolio-monthly-spend-prod`)
1. Open **AWS Billing -> Cost Explorer** grouped by Service (`CloudWatch`, `RUM`, `Bedrock`, `Lambda`).
2. Lower `REACT_APP_CW_RUM_SAMPLE_RATE` (e.g. `0.2` -> `0.05`) if RUM events grow unexpectedly, or verify Bedrock token usage in `/aws/lambda/gufran-ai-prod`.
