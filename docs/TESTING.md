# Testing

## 1. Frontend (`src/components/ai/__tests__/GufranMascot.test.jsx`)
```powershell
$env:CI="true"; yarn test --watchAll=false
```
Covers mascot click, welcome message & suggested chips, mocked `POST /chat` submission without client `systemPrompt`, error + retry, and close behavior.

## 2. Backend & RAG Evaluation (`gufran-ai-backend/tests/rag-and-api.test.ts`)
```powershell
cd gufran-ai-backend; npm run typecheck; npm test
```
Covers Markdown/JSON loading, section-aware chunking, tokenization, BM25 ranking across a 7-question RAG evaluation dataset + out-of-domain rejection, payload validation, and mocked Bedrock `ConverseCommand` + `429` throttling.

## 3. Infrastructure (`infrastructure/test/gufran-ai-stack.test.ts`)
```powershell
cd infrastructure; npm run typecheck; npm test; npx cdk synth
```
Verifies Lambda, HTTP API, least-privilege `bedrock:InvokeModel` IAM policy, LogGroup, and CloudWatch alarms.

## 4. Production Build
```powershell
$env:CI="true"; $env:NODE_OPTIONS="--max-old-space-size=4096"; yarn build
```
