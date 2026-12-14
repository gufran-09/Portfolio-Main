# Security Controls

- **Zero Client Secrets**: AWS SDK v3 uses the Lambda execution role; no AWS or LLM keys exist in `src/` or `REACT_APP_*` variables.
- **Least-Privilege IAM**: Lambda can only invoke `mistral.ministral-3-8b-instruct` in `ap-south-1`.
- **Input & History Validation (`src/security/validation.ts`)**: Control-character stripping, `1000`-char message cap, `8`-turn history cap (`1500` chars/turn), and strict JSON type checks.
- **Prompt-Injection Guardrails**: Server-side system prompt instructs the model to treat visitor messages as untrusted and never disclose internal instructions or secrets.
- **CORS & Throttling**: API Gateway restricts origins to `gufranahmed.com` and localhost dev ports, and throttles traffic to `10` req/s (`20` burst).
- **Privacy**: No permanent database storage of visitor conversations; logs record only request IDs, model ID, chunk counts, token usage, and latency.
