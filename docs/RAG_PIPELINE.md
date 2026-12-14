# RAG Pipeline

1. **Ingestion (`src/retrieval/loader.ts`)**: Reads Markdown and JSON files from `knowledge/` (skipping `ai-behavior/`, `metadata/`, and templates). Malformed JSON is skipped safely.
2. **Section-Aware Chunking (`src/retrieval/chunker.ts`)**: Splits Markdown by headings (`#`, `##`, `###`) and JSON by top-level entries, preserving `documentId`, `sourceFile`, `category`, `sectionHeading`, and `tags`.
3. **Tokenization & BM25 (`src/retrieval/tokenizer.ts`, `bm25.ts`)**: Normalizes text, strips stop words, expands domain synonyms, and scores chunks with BM25 (`k1 = 1.5`, `b = 0.75`) plus heading and recent-history boosts.
4. **Context Assembly (`src/llm/prompt-builder.ts`)**: Combines server-side `system-instructions.md`, security guardrails, and Top-K chunks within `maxContextTokensApprox` (`2200`).
5. **Extensible Interface (`src/retrieval/types.ts`)**: `KnowledgeRetriever` decouples retrieval from Bedrock so vector/hybrid retrieval can be plugged in later without changing the API handler.
