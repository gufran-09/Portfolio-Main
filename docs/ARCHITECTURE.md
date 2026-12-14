# Architecture

```text
Visitor Browser (https://gufranahmed.com)
  ├── Static React + CRACO App (AWS Amplify Hosting, ap-south-1)
  └── Gufran AI Mascot (src/components/ai/GufranMascot.jsx)
         │  POST /chat  (REACT_APP_GUFRAN_AI_API_URL)
         ▼
Amazon API Gateway HTTP API (CORS + Throttling: 10 RPS / 20 Burst)
         │
         ▼
AWS Lambda (Node.js 22 / TypeScript, 512 MB, 25s timeout)
  ├── Request Validation & Sanitization (src/security/validation.ts)
  ├── Lightweight BM25 RAG (src/retrieval/* over bundled knowledge/*.md, *.json)
  └── Amazon Bedrock Runtime ConverseCommand (mistral.ministral-3-8b-instruct, ap-south-1)
```

- **Frontend**: Preserves Create React App + CRACO (`build/`), React Router (`BrowserRouter`), GSAP ScrollTrigger, Lenis, and `GufranMascot`.
- **Backend (`gufran-ai-backend/`)**: Stateless serverless Lambda bundled via `esbuild` with `gufran-ai-knowledge-base/knowledge-base/` copied into `knowledge/`.
- **Infrastructure (`infrastructure/`)**: AWS CDK v2 TypeScript stack (`GufranAiStack`) targeting `ap-south-1`.
