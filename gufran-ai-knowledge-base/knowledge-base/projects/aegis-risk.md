# Loan Sentry (Aegis Risk) --- Project Knowledge Base

> Source: the supplied repository-inspection README/documentation dated
> 14 December 2026. This document preserves implementation distinctions
> and caveats stated in that source. Do not treat every integration as
> proof that a live production resource is currently active.

## 1. Project identity

-   **Name:** Loan Sentry (Aegis Risk)
-   **Category:** AI-assisted credit-risk underwriting, explainability,
    and portfolio-surveillance platform
-   **Primary purpose:** Help credit-risk officers and underwriters
    assess borrower default risk, verify income from payslips,
    understand model outputs, evaluate restructuring scenarios, generate
    underwriting documents, coordinate decision workflows, and monitor
    borrower risk over time.
-   **Application framework:** Next.js 16 App Router, React 19,
    TypeScript
-   **Primary data store:** PostgreSQL 16 on Amazon RDS, with Supabase
    fallback paths
-   **ML approach:** XGBoost model with deterministic TypeScript
    inference and local explainability
-   **Cloud platform:** AWS, region `ap-southeast-2` (Sydney)

## 2. Problem and solution

Loan Sentry provides an underwriting cockpit for credit-risk staff. It
combines borrower scoring, six-month payslip OCR and income
reconciliation, local feature explanations, counterfactual
restructuring, credit memo generation, adverse-action notice generation,
Straight-Through Processing (STP) orchestration, early-warning alerts,
and portfolio stress testing.

## 3. Implemented capabilities described in the source

### Credit-risk scoring

-   Single-applicant underwriting assessment and bulk CSV/JSON scoring.
-   Deterministic traversal of a **100-tree, 36-feature XGBoost model**
    stored at `ml/model.json`.
-   Risk tiers: low, medium, high, and critical.
-   The TypeScript inference implementation is
    `lib/scoring/xgboostPredict.ts`.

### Payslip OCR and income reconciliation

-   `POST /api/documents/parse-income` processes uploaded multi-page
    PDFs.
-   `pdf-lib` splits a multi-page PDF into single-page PDFs in memory.
-   Amazon Textract `DetectDocumentTextCommand` extracts employee name
    and monthly net/gross pay, including supported currency and table
    layouts.
-   The six-month average is reconciled against verified income with a
    tolerance of `max(₹250, 10% of verified income)` before borrower
    creation.

### Explainable AI and compliance artifacts

-   TreeSHAP-aligned local attributions and LIME explanations are
    implemented in `lib/scoring/explainability.ts`.
-   Generates a CFPB / ECOA Model Form C-1 Adverse Action Notice from
    the borrower detail workflow.
-   Protected demographic fields (Age, Gender, Race) are excluded from
    live underwriting scoring rules, according to the supplied source.

### Restructuring simulator

-   Interactive what-if sliders vary loan amount, tenure, and verified
    income.
-   Calls `POST /api/borrowers/[id]/rescore` to evaluate counterfactual
    scenarios.

### GenAI credit memos and decision workflows

-   Amazon Bedrock, using Claude 3.5 Haiku through `lib/aws/bedrock.ts`,
    generates structured credit underwriting memos.
-   A deterministic template fallback is described for Bedrock
    unavailability.
-   AWS Step Functions runs the STP workflow through
    `lib/aws/stepFunctions.ts` and
    `POST /api/borrowers/[id]/decision-workflow`.

### Continuous borrower surveillance

-   Risk-tiered monitoring cadence: critical daily, high weekly, medium
    biweekly, low monthly.
-   Detects risk escalation through bucket upgrades, an immediate PD
    jump of at least `+0.08`, or 30-day PD velocity of at least `+0.10`.
-   Appends scoring-history snapshots, raises alerts, and logs OCC SR
    11-7 events to CloudWatch.

### Alerts and communications

-   Alert triage console supports acknowledge and resolve workflows.
-   Amazon SNS email alerts are triggered for high/critical risk events.
-   Meta WhatsApp Cloud API v21.0 supports decision notifications and
    webhook processing.
-   WhatsApp integration is wrapped in a custom circuit breaker;
    simulation fallback is used when tokens are absent.

### Portfolio analytics

-   Expected Loss calculation: `EL = PD × LGD × EAD`.
-   Collateral-backed loss avoidance, tranche breakdowns, and an
    interactive `+200 bps` stagflation-shock toggle are described.

## 4. Architecture and request/data flow

### Application topology

-   React 19 frontend and 24 REST API route handlers run in a Next.js 16
    standalone Node.js container on AWS ECS Fargate.
-   Heavy/remote scoring calls an API Gateway/Lambda endpoint with a
    2,500 ms timeout.
-   If remote scoring is unavailable, the application falls back to
    in-process TypeScript XGBoost inference.
-   PostgreSQL access uses Amazon RDS PostgreSQL 16 when `DATABASE_URL`
    is configured, with Supabase fallback handlers.
-   AWS services are accessed through server-side integration modules.

### Important model/Lambda distinction

The source explicitly distinguishes two scoring implementations: 1. The
repository contains a trained 100-tree, 36-feature XGBoost artifact
(`ml/model.json`) traversed by `lib/scoring/xgboostPredict.ts` and
`scripts/predict.py`. 2. The checked-in `lambda/scoring_handler.py`
implements a logit-additive scoring model with SHAP-style attributions;
it does **not** load `ml/model.json`.

Do not describe the Lambda as serving the same serialized XGBoost
artifact unless that implementation is changed and verified.

### Authentication

-   Self-service signup is disabled (`POST /api/auth/signup` returns
    `403 REGISTRATION_DISABLED`).
-   `/signup` and `/login` redirect to `/signin`.
-   Access is restricted to the configured Risk Officer identity using
    signed HttpOnly `aegis_jwt` cookies.
-   Cognito helper modules exist as secondary/legacy verification paths;
    the source does not describe them as the primary current session
    gate.

### Deployment workflow

-   `.github/workflows/production-deploy.yml` runs lint/typecheck/tests;
    its Docker build/push steps are commented out.
-   `scripts/deploy_production.py` is described as the live deployment
    path: package source, trigger CodeBuild, update ECS Fargate, and
    invalidate CloudFront.

## 5. Technology stack

  ------------------------------------------------------------------------
  Layer                   Technologies            Role
  ----------------------- ----------------------- ------------------------
  Frontend/application    Next.js 16, React 19,   App Router UI, SSR, API
                          TypeScript              route handlers

  UI                      Tailwind CSS, Base UI,  Console, accessible
                          shadcn, Lucide,         primitives, charts
                          Recharts                

  Database                PostgreSQL 16, `pg`,    RDS primary storage and
                          Supabase client/SSR     Supabase fallback

  Validation/PDF          Zod, pdf-lib            Request validation and
                                                  PDF splitting

  ML                      XGBoost, Python,        Offline
                          pandas, scikit-learn,   training/benchmarking
                          SHAP                    and inference

  AWS SDK                 Textract, Bedrock       OCR, memos,
                          Runtime, Step           orchestration, alerts,
                          Functions, SNS,         audit
                          CloudWatch Logs,        
                          Cognito                 

  Messaging               Meta WhatsApp Business  Decision
                          Cloud API v21.0         notifications/webhooks

  Runtime/testing         Node test runner,       Unit/model tests and web
                          Vercel Analytics        analytics

  Container/deployment    Docker, CodeBuild, ECR, Containerized AWS
                          ECS Fargate, ALB,       deployment
                          CloudFront, WAF         
  ------------------------------------------------------------------------

## 6. Key source locations

-   `app/borrowers/page.tsx`: portfolio table, batch CSV, six-month OCR
    applicant workflow.
-   `app/borrowers/[id]/page.tsx`: borrower dossier, what-if simulator,
    Bedrock memo, adverse action notice.
-   `app/alerts/`: early-warning alert triage.
-   `app/analytics/`: expected-loss and stress-testing dashboard.
-   `app/monitoring/`: continuous surveillance dashboard.
-   `app/api/`: REST endpoints (source states 24 endpoints).
-   `lib/scoring/`: scoring seam, XGBoost traversal, TreeSHAP/LIME.
-   `lib/monitoring/engine.ts`: cadence and escalation engine.
-   `lib/aws/`: Textract, Bedrock, Step Functions, SNS, CloudWatch,
    WhatsApp clients.
-   `lib/db/postgres.ts`: RDS PostgreSQL connection pool.
-   `lambda/scoring_handler.py`: separate Lambda scoring implementation.
-   `ml/model.json`: trained 100-tree, 36-feature model artifact.
-   `scripts/deploy_production.py`: AWS deployment automation.
-   `Dockerfile`, `buildspec.yml`: container build/deployment
    configuration.

## 7. API surface highlighted by the source

All `/api/*` endpoints except health, auth, and WhatsApp webhook
verification require a Risk Officer session.

  ----------------------------------------------------------------------------------------
  Endpoint                                             Purpose
  ---------------------------------------------------- -----------------------------------
  `GET /api/health`                                    Liveness/readiness; optional DB and
                                                       model checks

  `POST /api/auth/signin`                              Risk Officer sign-in and HttpOnly
                                                       session cookies

  `POST /api/auth/signout`                             Clear session cookies

  `POST /api/auth/signup`                              Disabled

  `GET, POST /api/borrowers`                           Search/list and create borrower
                                                       after payslip reconciliation

  `POST /api/borrowers/batch-score`                    Bulk scoring

  `GET /api/borrowers/[id]/score`                      Borrower score and explanations

  `POST /api/borrowers/[id]/rescore`                   Re-score/what-if and append history

  `GET /api/borrowers/[id]/scoring-history`            Longitudinal score snapshots

  `POST /api/borrowers/[id]/decision`                  Persist approval/decline/refer
                                                       decision

  `POST /api/borrowers/[id]/decision-workflow`         Invoke Step Functions

  `POST /api/borrowers/[id]/memo`                      Bedrock credit memo

  `GET, POST /api/borrowers/[id]/alternative-credit`   Alternative cashflow/utility
                                                       signals

  `POST /api/borrowers/[id]/whatsapp`                  WhatsApp decision notification

  `POST /api/documents/parse-income`                   PDF splitting and Textract OCR

  `/api/monitoring`                                    Monitoring/SLA information

  `/api/alerts/[id]`                                   Alert acknowledge/resolve
                                                       operations
  ----------------------------------------------------------------------------------------

## 8. Setup and operational notes

-   Node.js 20.x and npm are the documented baseline.
-   Python 3.10+ is optional for ML training, seeding, and deployment
    scripts.
-   PostgreSQL 16 (RDS or local) and/or Supabase CLI/project.
-   AWS CLI v2 is needed for cloud operations.
-   Local development: `npm ci`, configure `.env`, then `npm run dev`.
-   Production build: `npm run build`; local production server:
    `npm run start`.
-   Container build/run: `docker build -t loan-sentry:latest .` and
    `docker run -p 3000:3000 --env-file .env loan-sentry:latest`.
-   RDS migrations and seeding are available through scripts such as
    `node scripts/migrate_rds.mjs` and `python scripts/seed_rds.py`.
    Confirm `DATABASE_URL` before running against remote infrastructure.

## 9. Security and reliability details

-   ECS Task IAM Role is intended to provide temporary AWS credentials
    in production; long-lived AWS keys should not be hardcoded.
-   PostgreSQL queries use parameterized SQL.
-   JWT/session fallback secrets and officer credentials must be
    replaced with strong runtime environment values in deployed
    environments.
-   WhatsApp calls use a circuit breaker.
-   Remote scoring has a bounded 2.5-second timeout and local fallback.
-   `.env` and `.env.local` are excluded from Git and Docker contexts,
    according to the source.

## 10. Verified implementation caveats --- do not overclaim

-   Lambda scoring handler and checked-in XGBoost artifact are different
    implementations.
-   Cognito helper modules are described as secondary/legacy paths, not
    the primary current authentication flow.
-   The GitHub production workflow's Docker build/push steps are
    commented out; deployment is described as being run by
    `scripts/deploy_production.py`.
-   The source names AWS resources and deployment topology, but this
    knowledge-base document alone does not independently verify that
    every named resource is currently running.
-   The project documentation names a 100-tree/36-feature model; do not
    infer model accuracy, dataset provenance, production performance, or
    fairness validation metrics unless separately documented.
-   Team maintainers listed in the source: Gufran Ahmed, N. Deekshitha,
    and M. Keerthan. Do not claim sole authorship of the entire team
    project without a contribution breakdown.

## 11. Suggested Gufran AI answer behavior

When asked about Loan Sentry/Aegis Risk: - Explain the product as a
credit-risk underwriting and surveillance platform. - Distinguish
deterministic XGBoost scoring from Bedrock-generated narrative credit
memos. - Explain that Textract handles payslip OCR; it is not the
credit-risk model. - Explain TreeSHAP-aligned/LIME explanations as model
interpretability outputs. - Mention the remote Lambda scoring seam and
local XGBoost fallback accurately. - Be transparent about the
Lambda/model artifact distinction. - Do not invent accuracy, borrower
counts, revenue, production uptime, or personal ownership claims.
