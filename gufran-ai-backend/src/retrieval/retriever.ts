import { BM25Index } from "./bm25";
import { chunkDocuments } from "./chunker";
import { loadKnowledgeDocuments } from "./loader";
import { KnowledgeChunk, KnowledgeRetriever, RetrievedChunk } from "./types";

export class LocalKnowledgeRetriever implements KnowledgeRetriever {
  private readonly docCount: number;
  private readonly chunks: KnowledgeChunk[];
  private readonly index: BM25Index;

  constructor(knowledgeDir?: string) {
    const docs = loadKnowledgeDocuments(knowledgeDir);
    this.docCount = docs.length;
    this.chunks = chunkDocuments(docs);
    this.index = new BM25Index(this.chunks);
  }

  retrieve(
    query: string,
    options: { topK?: number; minScore?: number; historyTexts?: string[] } = {}
  ): RetrievedChunk[] {
    return this.index.search(query, options);
  }

  getStats(): { documents: number; chunks: number } {
    return { documents: this.docCount, chunks: this.chunks.length };
  }
}
