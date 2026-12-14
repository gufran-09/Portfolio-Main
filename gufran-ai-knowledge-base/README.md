# Gufran AI — Knowledge Base

This package contains the initial, editable knowledge base for Gufran AI.

## Format strategy
- **Markdown (`.md`)**: narrative information, project stories, engineering philosophy, and detailed descriptions.
- **JSON (`.json`)**: structured facts that the application can parse deterministically.
- **Metadata**: verification state, source notes, and update guidance.

## Important accuracy rule
This is an initial draft based on information previously shared in conversations. It is not a verified public biography. Review every item before deploying it publicly. Anything marked `to_be_filled`, `needs_confirmation`, or `[PLACEHOLDER]` must not be presented by the chatbot as a confirmed fact.

## Suggested ingestion workflow
1. Edit the Markdown and JSON files in this repository.
2. Validate JSON files in CI.
3. Convert Markdown documents into text chunks.
4. Attach metadata such as `document_id`, `category`, `tags`, and `verification_status`.
5. Generate embeddings for each chunk.
6. Upsert chunks and embeddings into Supabase PostgreSQL with pgvector.
7. At query time, retrieve relevant chunks and pass them to the LLM with the Gufran AI system instructions.
8. Keep the original files in Git as the canonical, reviewable source of truth.

## Suggested database fields
`id`, `document_id`, `title`, `content`, `category`, `tags`, `verification_status`, `source_path`, `updated_at`, `embedding`.

Do not store API keys, private credentials, account identifiers, private contact details, or other secrets in this knowledge base.

## Verification statuses
- `verified`: explicitly shared as a fact; still review before public release.
- `needs_confirmation`: likely useful, but exact wording, scope, or current status should be confirmed.
- `to_be_filled`: information is missing; replace the placeholder.
- `time_sensitive`: may become outdated and should be checked before answering.

## Before publishing
- Confirm public usernames and profile URLs.
- Confirm project ownership, role, and contribution details.
- Remove any project, client, or employer information that is confidential.
- Check current project status, employment status, and dates.
- Do not claim proficiency levels unless you have assessed and confirmed them.
