export interface KnowledgeDocument {
  documentId: string;
  sourceFile: string;
  category: string;
  title: string;
  format: "markdown" | "json";
  rawContent: string;
  parsedJson?: unknown;
}

export interface KnowledgeChunk {
  chunkId: string;
  documentId: string;
  sourceFile: string;
  category: string;
  sectionHeading: string;
  content: string;
  tags: string[];
  tokens: string[];
}

export interface RetrievedChunk {
  chunk: KnowledgeChunk;
  score: number;
}

export interface KnowledgeRetriever {
  retrieve(query: string, options?: { topK?: number; minScore?: number; historyTexts?: string[] }): RetrievedChunk[];
  getStats(): { documents: number; chunks: number };
}
