import { KnowledgeChunk, RetrievedChunk } from "./types";
import { expandQueryTokens, tokenize } from "./tokenizer";

export class BM25Index {
  private readonly chunks: KnowledgeChunk[];
  private readonly docFreq: Map<string, number> = new Map();
  private readonly termFreqs: Map<string, number>[] = [];
  private readonly avgDocLen: number;
  private readonly k1 = 1.5;
  private readonly b = 0.75;

  constructor(chunks: KnowledgeChunk[]) {
    this.chunks = chunks;
    let totalLen = 0;

    for (const chunk of chunks) {
      const tf = new Map<string, number>();
      const unique = new Set<string>();
      for (const token of chunk.tokens) {
        tf.set(token, (tf.get(token) || 0) + 1);
        unique.add(token);
      }
      for (const term of unique) {
        this.docFreq.set(term, (this.docFreq.get(term) || 0) + 1);
      }
      this.termFreqs.push(tf);
      totalLen += chunk.tokens.length;
    }

    this.avgDocLen = chunks.length > 0 ? totalLen / chunks.length : 1;
  }

  search(
    query: string,
    options: { topK?: number; minScore?: number; historyTexts?: string[] } = {}
  ): RetrievedChunk[] {
    const topK = options.topK ?? 5;
    const minScore = options.minScore ?? 0.15;
    if (this.chunks.length === 0) return [];

    const queryTokens = expandQueryTokens(tokenize(query));
    const historyTokens = new Set<string>();
    for (const h of (options.historyTexts || []).slice(-2)) {
      for (const t of tokenize(h)) historyTokens.add(t);
    }

    if (queryTokens.length === 0 && historyTokens.size === 0) {
      return [];
    }

    const N = this.chunks.length;
    const results: RetrievedChunk[] = [];

    for (let i = 0; i < N; i++) {
      const chunk = this.chunks[i];
      const tfMap = this.termFreqs[i];
      const docLen = Math.max(1, chunk.tokens.length);
      let score = 0;

      for (const term of queryTokens) {
        const tf = tfMap.get(term) || 0;
        if (tf === 0) continue;
        const df = this.docFreq.get(term) || 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const norm = (tf * (this.k1 + 1)) / (tf + this.k1 * (1 - this.b + (this.b * docLen) / this.avgDocLen));
        score += idf * norm;
      }

      // Light heading & conversation follow-up boost
      const headingTokens = new Set(tokenize(chunk.sectionHeading));
      for (const term of queryTokens) {
        if (headingTokens.has(term)) score += 0.6;
      }
      for (const hTok of historyTokens) {
        if ((tfMap.get(hTok) || 0) > 0) score += 0.25;
      }

      if (score >= minScore) {
        results.push({ chunk, score });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }
}
