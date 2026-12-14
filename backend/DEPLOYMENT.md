# Gufran AI Backend — Deployment & Configuration

The portfolio frontend is hosted statically on **AWS Amplify** (`build/`), while **Gufran AI** (`backend/server.py` + `backend/knowledge_base.py`) runs as a separate Python FastAPI service so LLM API keys (`GEMINI_API_KEY` / `OPENAI_API_KEY`) remain strictly server-side.

## 1. Local Development

1. Create `backend/.env` from `backend/.env.example` and set `GEMINI_API_KEY` (or `OPENAI_API_KEY`).
2. Create a Python virtual environment and install dependencies:
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn server:app --host 0.0.0.0 --port 8000 --reload
   ```
3. In another terminal at the repository root, start the frontend:
   ```bash
   yarn start
   ```
   `package.json` proxies `/api/*` requests to `http://localhost:8000` during local development.

## 2. Automated Backend Tests

```bash
cd backend
pytest
```

## 3. Production Deployment (AWS Amplify Frontend + FastAPI Backend)

1. Deploy `backend/` (plus `gufran-ai-knowledge-base/`) to a Python host such as **AWS App Runner**, **AWS Lambda + API Gateway** (via `mangum`), or **Render / Railway**.
2. Configure server-side environment variables on that backend host:
   - `AI_PROVIDER=gemini` (or `openai`)
   - `GEMINI_API_KEY=<your-server-side-key>`
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `CORS_ORIGINS=https://gufranahmed.com,https://<your-amplify-app>.amplifyapp.com`
3. In **AWS Amplify Console → Hosting → Environment variables**, add:
   - `REACT_APP_CHAT_API_URL=https://<your-deployed-backend-origin>`
   *(Note: Never put `GEMINI_API_KEY` or `OPENAI_API_KEY` in `REACT_APP_*` variables.)*
4. Trigger a redeploy in AWS Amplify so the static build picks up `REACT_APP_CHAT_API_URL`.
