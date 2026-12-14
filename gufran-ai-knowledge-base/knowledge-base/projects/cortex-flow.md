# Cortex Flow --- Project Knowledge Base

> Source: supplied repository-inspection README/documentation dated 14
> December 2026. This document records both implemented capabilities and
> explicit production-readiness gaps from that source.

## 1. Project identity

-   **Name:** Cortex Flow
-   **Category:** Bring-Your-Own-LLM (BYO-LLM) orchestration application
-   **Purpose:** Let users connect their own OpenAI, Anthropic, and
    Google Gemini API keys, plan multi-model execution for a prompt,
    decompose complex work into dependent subtasks, and execute those
    subtasks in dependency-aware waves.
-   **Frontend:** Next.js 16.2.6, React 19.2.4
-   **Backend:** Node.js, Express 5
-   **Auth and persistence:** Supabase Auth and Supabase/PostgreSQL
-   **Graph visualization:** React Flow (`@xyflow/react`)

## 2. Product overview

Cortex Flow is not a single-model chatbot. It is a BYO-LLM orchestration
product. Users authenticate, provide provider API keys, and submit
prompts. The system classifies/decomposes the prompt, creates a
provider/model execution plan, estimates cost/token/latency, and can
execute dependent subtasks concurrently by execution wave. The interface
visualizes the plan and execution state as a graph.

Provider-specific API calls are made by the backend using the user's
stored provider key.

## 3. Main capabilities described in the source

-   Supabase email/password, Google, and GitHub authentication.
-   Protected `/chat` and `/settings` frontend routes.
-   Submission and validation of OpenAI, Anthropic, and Gemini API keys.
-   AES-256-GCM encryption of provider keys before database storage.
-   LLM-assisted prompt classification and task decomposition.
-   Dependency-aware subtask waves and model fallback selection.
-   Server-Sent Events (SSE) through `POST /api/execute/stream` for live
    subtask progress.
-   Planned cost, token, and latency estimates plus execution analytics.
-   Persistent authenticated chat threads and messages.
-   Guest chat state stored locally in the browser.
-   Session facts and decisions reused across later turns.
-   Interactive React Flow graph for plan and execution state.

## 4. Architecture

### Frontend

-   `app/page.tsx`: landing page.
-   `app/login/page.tsx`: email/password and OAuth sign-in.
-   `app/chat/page.tsx`: chat application.
-   `app/settings/page.tsx`: provider keys, model availability, and
    session context.
-   `app/lib/context.tsx`: global chat state, auth listener, chat CRUD,
    planning, and execution state.
-   `app/lib/api.ts`: frontend HTTP calls and SSE parsing.
-   `app/lib/supabase.ts`, `app/lib/supabase-server.ts`: browser/server
    Supabase clients.
-   `proxy.ts`: refreshes Supabase sessions and redirects
    unauthenticated `/chat` and `/settings` requests.

Authenticated chat threads/messages are loaded and persisted through the
backend. Guest mode uses localStorage key `cortex_flow_guest_chats`;
guest chat data is not persisted to Supabase.

### Backend

-   `backend/index.js`: Express entry point.
-   `backend/routes/`: key management, models, plans, execution,
    history, analytics, and chat.
-   `backend/core/router.js`: provider-backed plan generation and
    response normalization.
-   `backend/core/decomposer.js`: task decomposition.
-   `backend/core/executor.js`: execution waves, provider calls,
    fallback behavior, and streamed progress.
-   `backend/core/memory.js`: reads/writes session facts and decisions.
-   `backend/security/vault.js`: provider-key encryption/decryption.
-   Default backend port is `8000` unless `PORT` is set.

### Data and execution flow

1.  User signs in through Supabase Auth.
2.  User connects one or more provider API keys in Settings.
3.  Frontend sends a prompt and available model information to the
    Express backend.
4.  Backend uses a provider model to classify/decompose the prompt and
    produce a plan.
5.  Dependencies are organized into execution waves.
6.  Executor invokes selected provider/model combinations, applies
    fallback behavior, and can stream progress over SSE.
7.  Plan, execution, analytics, chat, and session context are stored
    through Supabase-backed data operations.
8.  React Flow visualizes plan dependencies and execution status.

## 5. Technology stack

  -------------------------------------------------------------------------
  Area                    Technology                Actual role
  ----------------------- ------------------------- -----------------------
  Frontend                Next.js 16.2.6, React     App routes, UI, proxy
                          19.2.4                    auth guards

  Styling/UI              Tailwind CSS 4, Framer    Styling, animation,
                          Motion, Lucide React      icons

  Graph                   `@xyflow/react`           Plan/dependency
                                                    visualization

  Auth/database client    `@supabase/ssr`,          Browser/server auth and
                          `@supabase/supabase-js`   chat persistence

  Backend                 Node.js, Express 5        REST API, key
                                                    validation,
                                                    orchestration, SSE

  Provider SDKs           OpenAI, Anthropic, Google LLM provider calls
                          Generative AI             

  Data store              Supabase/PostgreSQL       Keys, model registry,
                                                    plans, executions,
                                                    chat, context

  Validation/security     Zod, Helmet, CORS,        Request validation and
                          express-rate-limit        HTTP controls
  -------------------------------------------------------------------------

The repository uses npm and includes lockfiles. The source says no
Docker, CI workflow, or hosting configuration is currently present.

## 6. API surface

  ----------------------------------------------------------------------------------------
  Method                  Path                                     Purpose
  ----------------------- ---------------------------------------- -----------------------
  `GET`                   `/health`                                Backend health

  `POST`                  `/api/keys`                              Validate and store
                                                                   provider key

  `GET`                   `/api/keys/models?session_id=...`        Models available to a
                                                                   session

  `GET`                   `/api/models?session_id=...`             Model-discovery
                                                                   compatibility alias

  `POST`                  `/api/plan`                              Generate/store
                                                                   execution plan

  `POST`                  `/api/plan/:planId/edit`                 Edit plan and
                                                                   recalculate estimates

  `POST`                  `/api/execute`                           Batch execution

  `POST`                  `/api/execute/stream`                    SSE execution progress

  `GET`                   `/api/history?session_id=...`            Paginated execution
                                                                   history

  `GET`                   `/api/analytics?session_id=...`          Session summary and
                                                                   model costs

  `POST`                  `/api/chat/sync-user`                    Synchronize
                                                                   authenticated user
                                                                   profile

  `GET`                   `/api/chat/threads?user_id=...`          Load chat
                                                                   threads/messages

  `POST`                  `/api/chat/threads`                      Create thread

  `PATCH`                 `/api/chat/threads/:id`                  Rename thread

  `DELETE`                `/api/chat/threads/:id`                  Delete thread/messages

  `POST`                  `/api/chat/threads/:threadId/messages`   Upsert message

  `PATCH`                 `/api/chat/messages/:id`                 Update message
  ----------------------------------------------------------------------------------------

## 7. Data model and persistence

The supplied setup SQL creates/seeds: - `api_key_vault` -
`model_registry` - `executions` - `session_context` - `users` -
`chat_threads` - `chat_messages`

The source also identifies code references to schema elements not fully
represented in `setup.sql`, including: - `sessions` - `plans` - `iv` and
`auth_tag` columns on `api_key_vault` - Potential provider-specific
execution/plan column shapes

No migration framework or complete migration runner is configured.
`backend/db/migrate_plans.js` is described as an incomplete migration
attempt relying on a Supabase `exec_sql` RPC.

## 8. Security model and important caveats

### Implemented controls described

-   Provider keys are encrypted with AES-256-GCM before database
    storage.
-   The encryption key input must be exactly 32 characters.
-   Provider keys are not returned in key-management responses.
-   Backend uses Helmet, Zod validation, JSON size limits, and
    route-specific/global rate limiting.
-   Supabase service-role key and encryption key must remain
    server-only.
-   Frontend uses Supabase Auth and proxy-based page protection.

### Production gaps explicitly identified by the source

-   Backend chat/session operations accept user/session identifiers from
    request parameters/body but do not currently validate a Supabase
    bearer token on those routes.
-   The current backend does not enforce route ownership for
    chat/session operations; this is not a complete server-side
    authorization boundary.
-   The setup SQL does not define RLS policies.
-   CORS currently allows `*`; production should restrict it to the
    actual frontend origin.
-   The schema setup is incomplete relative to all source references.
-   No checked-in Docker/container deployment, CI workflow, or hosting
    configuration exists.
-   A production deployment still needs HTTPS, secret management,
    backups, logging, monitoring, and separate frontend/backend hosting.
-   `DAILY_CAP_USD` parsing exists, but live spend-cap enforcement
    depends on execution analytics and should not be claimed as
    guaranteed without verification.

## 9. Setup and run instructions

### Prerequisites

-   Node.js and npm; no Node engine pin is declared, so supported
    version should be confirmed.
-   Supabase project.
-   API keys for the LLM providers the user wants to enable.
-   Google/GitHub OAuth configuration in Supabase if those login options
    are used.

### Install

``` bash
npm ci
cd backend
npm ci
cd ..
```

### Environment

Frontend `.env.local`: - `NEXT_PUBLIC_SUPABASE_URL` -
`NEXT_PUBLIC_SUPABASE_ANON_KEY` - `NEXT_PUBLIC_API_URL` (defaults to
`http://localhost:8000`)

Backend `.env`: - `SUPABASE_URL` - `SUPABASE_SERVICE_KEY` -
`ENCRYPTION_KEY` (exactly 32 characters) - Optional `PORT`,
`DAILY_CAP_USD`, `NODE_ENV`, `GEMINI_MAX_RETRY_WAIT_MS`

Never place service-role keys, provider keys, or `ENCRYPTION_KEY` in
`NEXT_PUBLIC_*` variables.

### Run locally

Backend terminal:

``` bash
cd backend
npm run dev
```

Frontend terminal:

``` bash
npm run dev
```

Frontend defaults to `http://localhost:3000`; backend health endpoint is
`http://localhost:8000/health`.

### Database setup

Run `backend/db/setup.sql` in Supabase SQL Editor, then manually
reconcile the additional schema requirements listed above before
treating the database setup as production-ready.

## 10. Testing and quality notes

-   Frontend lint: `npm run lint`; source reports no errors and two
    unused-variable warnings.
-   Frontend build requires valid public Supabase environment variables
    during prerendering.
-   Standalone backend tests include:
    -   `node core/test_token_counter.js`
    -   `node test_integration_all.js`
    -   `node test/security_audit.js`
    -   `node test/smoke_test.js`
-   `smoke_test.js` is a live-provider test and needs real
    OpenAI/Anthropic keys, a running backend, database configuration,
    and valid provider accounts.
-   Backend `npm test` is a placeholder that exits with an error.
-   There is no unified automated test runner or coverage configuration.

## 11. Suggested Gufran AI answer behavior

When asked about Cortex Flow: - Explain it as a BYO-LLM orchestration
application, not a model-training project. - Explain task
classification/decomposition, dependency waves, provider/model
selection, fallback, and SSE progress. - Clarify that users supply their
own provider API keys; provider calls occur on the backend. - Explain
the React Flow graph as a visualization of plan dependencies and
execution state. - Be candid about production-readiness gaps: backend
auth/ownership enforcement, missing RLS, wildcard CORS, incomplete
schema migration, and absent deployment configuration. - Do not claim
the platform is production-hardened or deployed unless new evidence
confirms those facts.
