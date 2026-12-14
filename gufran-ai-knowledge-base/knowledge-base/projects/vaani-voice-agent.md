# Vaani Voice Agent

> Knowledge-base entry for Gufran AI. Use this document as the source of truth for answering questions about the Vaani Voice Agent project. Distinguish implemented functionality from simulated, partially implemented, optional, and deployment-dependent functionality. Do not claim that every feature is production-ready.

## 1. Project identity

**Name:** Vaani Voice Agent  
**Category:** AI voice agent, conversational commerce, hospitality operations  
**Application type:** Next.js full-stack web application with browser voice/chat ordering, kitchen operations, and telephony webhook support.  
**Primary domain:** Cafes and hospitality venues.

Vaani Voice Agent allows guests to place food and beverage orders through a browser-based voice/chat interface or a Twilio/SIP-compatible phone webhook. Cafe staff can manage kitchen tickets and menu stock through an operations interface.

## 2. Problem and solution

Hospitality venues need a way to handle incoming orders across digital and phone channels while keeping menu availability, order state, and kitchen operations synchronized.

Vaani combines:
- A conversational ordering agent that can interpret multi-turn requests.
- Menu lookup and spoken-alias matching.
- Draft-order management and order confirmation.
- Kitchen ticket tracking and stock-out handling.
- Browser speech input/output and telephony webhook endpoints.
- Organization/property-aware data access.

Avoid claiming that the application is already deployed at scale or used by real customers unless separately verified.

## 3. Technology stack

| Layer | Technologies | Role |
|---|---|---|
| Application | Next.js 13.5.1 App Router, React 18.2, TypeScript 5.2 | Full-stack UI and API routes |
| UI | Tailwind CSS, Radix UI, Lucide React, Framer Motion, Three.js | Styling, primitives, animation, landing visuals |
| Database | PostgreSQL using `pg`; designed for Amazon RDS | Organizations, properties, menus, orders, calls, notifications, audit logs |
| Authentication | Amazon Cognito, JWT cookies, bcryptjs | User authentication and sessions |
| LLM | Local Ollama (`qwen3.5:4b-q4_K_M`) with optional Amazon Bedrock provider | Conversational reasoning and tool calling |
| STT | Python Flask + faster-whisper (`large-v3-turbo`) | Speech-to-text transcription |
| TTS | Optional local TTS service or browser `window.speechSynthesis` | Spoken agent responses |
| Hosting configuration | Netlify Next.js plugin | Next.js deployment adapter |
| AWS services | Amazon RDS, Cognito, optional Bedrock | Managed database, identity, and model inference |

## 4. Architecture

### Main components

- **Next.js frontend and BFF:** Browser clients call server API routes; they do not connect directly to PostgreSQL.
- **Data gateway:** `POST /api/data` provides an allowlisted database access layer and checks organization/property membership.
- **Agent endpoint:** `POST /api/agent/chat` coordinates conversation history, menu lookup, model calls, tool execution, and order state.
- **LLM provider abstraction:** `lib/agent/llm-provider.ts` selects between Ollama and Bedrock implementations.
- **Speech services:** `POST /api/agent/transcribe` proxies audio to a separate faster-whisper service. TTS can use a local service or browser speech synthesis.
- **PostgreSQL:** Stores hospitality data and operational records.
- **Kitchen Display System:** Kitchen endpoints expose active tickets and allow status transitions and stock availability updates.
- **Telephony gateway:** Twilio/SIP-compatible webhook endpoints return TwiML for inbound calls and speech turns.

### Browser voice-order flow

1. Guest records audio in the browser.
2. Browser sends audio to `POST /api/agent/transcribe`.
3. The Next.js route forwards the audio to the configured faster-whisper service.
4. Transcribed text is sent to `POST /api/agent/chat`.
5. The agent queries PostgreSQL for menu items and spoken aliases.
6. The model selects from available tools for menu lookup, draft-order changes, and order confirmation.
7. The server updates order state in PostgreSQL, including atomic order commits where implemented.
8. The response is returned to the browser.
9. The browser speaks the response through the configured TTS path.

If the Whisper service is offline, the transcription endpoint may use a client-provided hint when available; otherwise it can return an unavailable response. Do not describe local Whisper as automatically available in a cloud deployment.

### Phone-order flow

1. Telephony provider sends an inbound request to `POST /api/telephony/inbound`.
2. The route returns TwiML with a greeting and a speech gather action.
3. Speech results are posted to `POST /api/telephony/turn`.
4. The turn handler forwards the recognized speech to the agent chat endpoint.
5. The agent response is converted into TwiML speech and another gather/hangup response.

**Important limitation:** The current README reports that `app/api/telephony/turn/route.ts` forwards to a hardcoded `http://localhost:3000/api/agent/chat` URL. This must be corrected to use a deployment-safe origin/configuration before relying on telephony in production.

### Kitchen operations flow

- The live operations interface polls `GET /api/kitchen/orders`.
- Staff can update ticket status through `PATCH /api/kitchen/orders`.
- Supported progression is described as `received -> preparing -> ready -> completed`.
- Staff can toggle menu stock through `POST /api/kitchen/stock-toggle`.
- Stock-out handling can invoke a replanner to identify affected open orders.

## 5. Features and implementation status

### Implemented according to the project README

- Landing page with scroll-driven cup storytelling and ambient Three.js visuals.
- Interactive voice-ordering demo modal.
- Multi-turn AI ordering endpoint.
- PostgreSQL menu lookup and spoken-alias matching.
- Draft-order state and order confirmation tools.
- Queue-aware preparation-time ETA calculation.
- Atomic order commit logic.
- Speech-to-text proxy endpoint to faster-whisper.
- Optional text-to-speech proxy and browser speech synthesis fallback.
- Live kitchen ticket board and ticket status progression.
- Menu stock toggling and open-order replanning.
- Twilio/SIP-compatible inbound and speech-turn webhook endpoints.
- Centralized database API with explicit table allowlist and membership checks.
- Seven Markdown hospitality policy/menu documents loaded into compact agent prompts.

### Simulated functionality

**SMS notifications are simulated, not actually sent.**

`MockSmsProvider` validates and normalizes Indian `+91` mobile numbers and persists notification records with status `simulated` and label `SIMULATED — NOT SENT`. The project README explicitly states that no external SMS gateway is called.

Do not tell visitors that Vaani sends real SMS messages.

### Partially implemented / static demo areas

The following secondary dashboard routes are described as static/demo UI and do not yet consistently query `/api/data`:
- Analytics
- Audit logs
- Calls
- Guest requests
- Inventory
- Knowledge base
- Menus
- Orders
- Properties
- Reservations
- Settings
- Subscription

Some primary routes such as `/app`, `/app/ai-receptionist`, `/app/live-operations`, `/app/integrations`, and `/app/team` are described as making live API/database calls. Do not generalize this to every dashboard page.

## 6. Key source files

| File | Responsibility |
|---|---|
| `app/api/agent/chat/route.ts` | Primary AI ordering and tool-execution endpoint |
| `lib/agent/orchestrator.ts` | Multi-turn agent loop and session history |
| `lib/agent/tools.ts` | Menu/order tools and database operations |
| `lib/agent/llm-provider.ts` | Ollama/Bedrock provider abstraction |
| `lib/agent/ollama.ts` | Local Ollama client |
| `lib/agent/bedrock.ts` | Amazon Bedrock Converse API wrapper |
| `lib/agent/knowledge.ts` | Loads Markdown knowledge documents into prompts |
| `lib/agent/prep-time.ts` | Queue-aware preparation-time estimate |
| `lib/agent/replanner.ts` | Stock-out impact/replanning logic |
| `lib/agent/tts.ts` | Client-side TTS helper |
| `app/api/agent/transcribe/route.ts` | Audio transcription proxy |
| `app/api/agent/synthesize/route.ts` | Optional local TTS proxy |
| `app/api/kitchen/orders/route.ts` | Kitchen ticket listing and status updates |
| `app/api/kitchen/stock-toggle/route.ts` | Stock availability toggle |
| `app/api/telephony/inbound/route.ts` | Inbound telephony TwiML webhook |
| `app/api/telephony/turn/route.ts` | Telephony speech-turn handler |
| `app/api/data/route.ts` | Allowlisted PostgreSQL data API |
| `app/api/auth/route.ts` | Cognito and fallback authentication |
| `lib/server-db.ts` | PostgreSQL pool and transaction helper |
| `lib/server-auth.ts` | Server-side auth helpers |
| `lib/jwt.ts` | HMAC JWT sign/verify |
| `db/schema.sql` | PostgreSQL schema (18 tables and indexes, per README) |
| `knowledge/` | Seven hospitality policy/menu Markdown documents |
| `scripts/whisper_service.py` | Local faster-whisper Flask service |

## 7. Database and data model

The PostgreSQL schema is described as containing 18 tables, including entities for:
- Organizations and properties
- Memberships and profiles
- Menu categories and menu items
- Orders and order items
- Calls
- Notifications
- Audit logs

The schema is managed through raw SQL in `db/schema.sql`; the README says no migration framework such as Prisma or Drizzle is configured.

The repository includes `db/seed-cafe.sql` for cafe categories and 28 menu items, plus `scripts/seed-menu.ts` as an alternate seeding path.

## 8. Authentication and security details

- Cognito sign-up/sign-in is used when the required User Pool and App Client configuration is present.
- The application also has a local/database fallback authentication path.
- HMAC-signed JWTs are stored in httpOnly cookies.
- The data API uses an explicit table allowlist and validates SQL identifiers.
- Organization/property membership checks are applied to data access.

### Security caveats requiring review before public production use

1. `lib/jwt.ts` reportedly falls back to a hardcoded development secret if `JWT_SECRET` is absent. Set a strong secret in every deployed environment and remove unsafe fallback behavior.
2. The authentication route reportedly includes a local demo/judge fallback that can sign in/create a demo user. Review and disable this before exposing the app to untrusted public traffic.
3. Database SSL is enabled by default, but the README notes `rejectUnauthorized: false`; review certificate validation for production.
4. Keep `DATABASE_URL`, `JWT_SECRET`, AWS credentials, Cognito configuration, and local service URLs server-side. Never expose secrets through `NEXT_PUBLIC_` variables.
5. Validate telephony provider signatures and webhook authenticity before treating inbound calls as trusted.
6. Review rate limiting, abuse controls, request-size limits, authorization coverage, and audit logging before production launch.

## 9. Prerequisites and local setup

### Required or conditionally required

- Node.js 20+ and npm.
- PostgreSQL instance; Amazon RDS is the documented AWS option.
- `psql` CLI to initialize the database.
- AWS account/configuration if using Cognito or Bedrock.

### Optional local AI/speech services

- Python 3.10+ with `faster-whisper`, `flask`, and `flask-cors` for local STT.
- Ollama daemon and configured model for local LLM inference.
- Optional local TTS service configured through `LOCAL_TTS_URL`.

### Setup outline

```bash
git clone <repository-url>
cd Vaani-Voice-Agent
npm install
cp .env.example .env.local
```

Configure `.env.local`, then initialize the database:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Optional menu seed:

```bash
psql "$DATABASE_URL" -f db/seed-cafe.sql
```

Optional local speech service:

```bash
pip install faster-whisper flask flask-cors
python scripts/whisper_service.py
```

Run the Next.js application:

```bash
npm run dev
```

The README lists `http://localhost:3000` as the local application URL.

Optional Ollama setup:

```bash
ollama serve
ollama pull qwen3.5:4b-q4_K_M
```

## 10. Environment configuration

Important variables documented by the project:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL/RDS connection string |
| `DATABASE_SSL` | Controls database SSL behavior |
| `VAANI_PROPERTY_ID` | Default property context for agent/KDS |
| `JWT_SECRET` | HMAC session signing secret |
| `AWS_REGION` | AWS region for Cognito/Bedrock configuration |
| `COGNITO_USER_POOL_ID` | Cognito User Pool |
| `COGNITO_CLIENT_ID` | Cognito App Client |
| `AWS_PROFILE` | Optional AWS CLI/SDK profile |
| `OLLAMA_BASE_URL` | Ollama server URL |
| `OLLAMA_MODEL` | Ollama model tag |
| `USE_BEDROCK` | Enables Bedrock path/fallback when set to `true` |
| `BEDROCK_MODEL_ID` | Bedrock model identifier |
| `BEDROCK_REGION` | Bedrock Runtime region |
| `WHISPER_URL` | URL of local/hosted Whisper service |
| `LOCAL_TTS_URL` | Optional local TTS service URL |
| `WHISPER_MODEL` | faster-whisper model name |
| `WHISPER_DEVICE` | `cuda` or `cpu` |
| `WHISPER_COMPUTE_TYPE` | Model precision/compute type |
| `WHISPER_PORT` | Whisper service port |

Do not publish actual values, credentials, or secrets in portfolio content.

## 11. Deployment status and production caveats

The repository contains a Netlify Next.js deployment configuration (`netlify.toml`) using `@netlify/plugin-nextjs`, with `npx next build` and `.next` output.

The README also describes AWS infrastructure guidance for RDS PostgreSQL and Cognito. This is setup guidance, not proof that the application has been deployed to AWS.

Important deployment dependencies:
- Netlify/cloud hosting does not automatically host the local Python Whisper service or local Ollama daemon.
- In cloud deployment, speech transcription requires a reachable `WHISPER_URL` or a supported client-hint fallback.
- Cloud LLM inference requires Bedrock to be enabled and configured, or another reachable model provider.
- Telephony callback currently has a hardcoded localhost target and must be fixed.
- Local machine-specific CUDA/cuDNN paths exist in the Whisper script and must be removed or made configurable for other hosts.
- The project README states that without reachable Whisper/Ollama services, the application will not have the same speech/LLM behavior as local development.

## 12. Testing and quality checks

No automated Jest, Vitest, or Playwright test runner is described as configured.

Manual scripts documented:
- `npx tsx scripts/test-member2-llm.ts` — knowledge prompt assembly.
- `npx tsx scripts/test-db-tools.ts` — menu search, draft orders, and tool handlers.
- `npx tsx scripts/test-db-audit.ts` — table counts, property isolation, pagination.
- `npx tsx scripts/test-e2e-voice-sms.ts` — phone normalization, atomic order commit, simulated SMS persistence.
- `npx tsx scripts/test-agent.ts` — end-to-end `/api/agent/chat` test requiring a running server.

Quality commands:
```bash
npm run lint
npm run typecheck
npm run build
```

The README says the build config ignores ESLint during builds, so lint and typecheck should be run explicitly rather than assuming a successful build validates them.

## 13. How to describe the project in a portfolio

A concise, technically accurate description:

"Vaani Voice Agent is a hospitality-focused conversational ordering platform built with Next.js, PostgreSQL, and an interchangeable Ollama/Amazon Bedrock inference layer. It supports multi-turn menu-aware ordering, draft and confirmed order workflows, browser speech interfaces, telephony webhook integration, and a live kitchen ticket board. The project also explores speech processing with faster-whisper and operational workflows such as stock-out replanning."

Suggested engineering themes to discuss:
- Tool-using LLM agents connected to structured business operations.
- Multi-turn state management and safe order confirmation.
- Provider abstraction across local Ollama and Amazon Bedrock.
- Speech pipeline boundaries between STT, LLM orchestration, and TTS.
- PostgreSQL transactions and organization/property isolation.
- Operational workflows for kitchen tickets and stock availability.
- Honest separation of working features, simulated integrations, and unfinished dashboard modules.

Do not claim:
- Real SMS delivery; SMS is simulated.
- Production-grade telephony deployment; the callback contains a localhost URL.
- All dashboard modules are live; several are static/demo pages.
- Cloud-hosted Whisper or Ollama is already provisioned.
- A production AWS deployment exists merely because RDS/Cognito setup notes are present.
- A specific number of real users, orders, cafes, or revenue without evidence.

## 14. Unknowns that require owner confirmation

- Repository URL and public live demo URL.
- Whether the application has been deployed and where.
- Whether Amazon Bedrock is currently enabled and which model/region is actually used in the target environment.
- Whether Twilio or another telephony provider has been connected with valid credentials and webhook signature verification.
- Whether any hosted Whisper/TTS services exist.
- Whether the demo fallback authentication has been disabled.
- Whether the static dashboard pages have since been implemented.
- Whether SMS delivery has been integrated with a real provider.
- Project ownership, team size, dates, and measurable outcomes.
- License; the README says no license is specified.

## 15. Guidance for Gufran AI

When asked about Vaani:
1. Explain it as a hospitality voice-and-chat ordering and operations platform.
2. Mention Next.js, TypeScript, PostgreSQL, Ollama/Bedrock, faster-whisper, and optional TTS when relevant.
3. Clearly distinguish the implemented agent/KDS/API paths from simulated SMS and static dashboard areas.
4. If asked about production readiness, disclose the documented risks: hardcoded localhost telephony callback, local-only speech/model dependencies unless separately hosted, insecure JWT fallback secret, and demo authentication fallback.
5. If a detail is unknown, say it is not confirmed in the project documentation rather than inventing it.
6. Do not present the project as a fully deployed commercial system unless the owner provides evidence.
