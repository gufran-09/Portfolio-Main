# Structured Application Logging

## Scope

- **Backend (`gufran-ai-chat-prod`)**: Emits structured JSON logs to `/aws/lambda/gufran-ai-prod` with **14-day retention**.
- **Frontend**: Static React SPA hosted on Amplify; browser errors and failed HTTP calls are sent to CloudWatch RUM (not CloudWatch Logs).

## JSON Log Schema (`gufran-ai-backend/src/api/chat.ts`)

```json
{
  "timestamp": "2026-12-14T16:30:00.000Z",
  "level": "INFO",
  "service": "gufran-ai",
  "environment": "production",
  "event": "gufran_ai_chat_success",
  "requestId": "req-...",
  "route": "/chat",
  "method": "POST",
  "statusCode": 200,
  "durationMs": 412,
  "modelId": "mistral.ministral-3-8b-instruct",
  "retrievedChunks": 4,
  "inputTokens": 980,
  "outputTokens": 180
}
```

## Privacy & Security Exclusions

Never log:
- User chatbot prompts or generated answers
- Authorization headers, cookies, API keys, or session tokens
- Email addresses, IP-derived PII, or form field payloads
- Raw unsanitized newline characters (`\r`, `\n` are stripped from error codes)
