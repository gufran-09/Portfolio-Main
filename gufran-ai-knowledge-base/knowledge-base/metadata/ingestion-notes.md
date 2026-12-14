# Knowledge Ingestion Notes

## Recommended pipeline
1. Read approved Markdown and JSON files from the repository.
2. Validate JSON against a schema.
3. Parse Markdown front matter and headings.
4. Normalize content into documents and chunks.
5. Attach metadata and verification status to every chunk.
6. Exclude private or unverified content from public retrieval where appropriate.
7. Generate embeddings using the chosen embedding model.
8. Upsert chunks and vectors into Supabase PostgreSQL with pgvector.
9. On file changes, replace only chunks belonging to the changed `document_id`.
10. Log ingestion version and timestamp.

## Suggested retrieval policy
- Prefer exact structured JSON facts for simple factual questions such as education dates and percentages.
- Use vector retrieval for narrative questions about projects, motivation, experience, and engineering interests.
- Combine both for questions that require facts plus explanation.
- Filter out `to_be_filled` content.
- Treat `needs_confirmation` as qualified context, not a hard fact.
- Include source document identifiers in internal responses for traceability.

## Security
- Keep Supabase service-role keys and LLM API keys in server-side environment variables or a secrets manager.
- Never ship privileged credentials to browser code.
- Apply database access controls so public visitors can only query approved knowledge through the backend.
- Rate-limit the chatbot endpoint and validate inputs.
