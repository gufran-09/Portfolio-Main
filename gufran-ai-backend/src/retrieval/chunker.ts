import { tokenize } from "./tokenizer";
import { KnowledgeChunk, KnowledgeDocument } from "./types";

const MAX_CHUNK_CHARS = 2000;

function chunkMarkdown(doc: KnowledgeDocument): KnowledgeChunk[] {
  const sections = doc.rawContent.split(/(?=^#{1,3}\s+)/m).map((s) => s.trim()).filter(Boolean);
  const chunks: KnowledgeChunk[] = [];

  sections.forEach((sec, idx) => {
    const firstLine = sec.split("\n")[0] || "";
    const heading = firstLine.startsWith("#")
      ? firstLine.replace(/^#+\s*/, "").trim()
      : doc.title;
    const clipped = sec.length > MAX_CHUNK_CHARS ? `${sec.slice(0, MAX_CHUNK_CHARS)}\n...` : sec;
    const content = `[${doc.category} / ${heading}]\n${clipped}`;

    chunks.push({
      chunkId: `${doc.documentId}#${idx}`,
      documentId: doc.documentId,
      sourceFile: doc.sourceFile,
      category: doc.category,
      sectionHeading: heading,
      content,
      tags: [doc.category, doc.title.toLowerCase()],
      tokens: tokenize(`${doc.category} ${heading} ${clipped}`),
    });
  });

  return chunks;
}

function chunkJson(doc: KnowledgeDocument): KnowledgeChunk[] {
  const parsed = doc.parsedJson;
  if (!parsed || typeof parsed !== "object") return [];

  const chunks: KnowledgeChunk[] = [];

  if (Array.isArray(parsed)) {
    parsed.forEach((item, idx) => {
      const heading =
        (item && typeof item === "object" && ("name" in item || "title" in item || "question" in item)
          ? String((item as Record<string, unknown>).name || (item as Record<string, unknown>).title || (item as Record<string, unknown>).question)
          : `${doc.title} #${idx + 1}`);
      const serialized = `${heading}:\n${JSON.stringify(item, null, 2)}`.slice(0, MAX_CHUNK_CHARS);
      chunks.push({
        chunkId: `${doc.documentId}#${idx}`,
        documentId: doc.documentId,
        sourceFile: doc.sourceFile,
        category: doc.category,
        sectionHeading: heading,
        content: serialized,
        tags: [doc.category],
        tokens: tokenize(`${doc.category} ${serialized}`),
      });
    });
    return chunks;
  }

  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (Array.isArray(value) && value.length > 0) {
      value.forEach((item, idx) => {
        const heading =
          item && typeof item === "object"
            ? String(
                (item as Record<string, unknown>).name ||
                  (item as Record<string, unknown>).title ||
                  (item as Record<string, unknown>).question ||
                  `${doc.title} (${key} #${idx + 1})`
              )
            : `${doc.title} (${key} #${idx + 1})`;
        const serialized = `${heading}:\n${JSON.stringify(item, null, 2)}`.slice(0, MAX_CHUNK_CHARS);
        chunks.push({
          chunkId: `${doc.documentId}#${key}.${idx}`,
          documentId: doc.documentId,
          sourceFile: doc.sourceFile,
          category: doc.category,
          sectionHeading: heading,
          content: serialized,
          tags: [doc.category, key],
          tokens: tokenize(`${doc.category} ${key} ${serialized}`),
        });
      });
    } else {
      const heading = `${doc.title}: ${key}`;
      const serialized = `${heading}:\n${JSON.stringify(value, null, 2)}`.slice(0, MAX_CHUNK_CHARS);
      chunks.push({
        chunkId: `${doc.documentId}#${key}`,
        documentId: doc.documentId,
        sourceFile: doc.sourceFile,
        category: doc.category,
        sectionHeading: heading,
        content: serialized,
        tags: [doc.category, key],
        tokens: tokenize(`${doc.category} ${key} ${serialized}`),
      });
    }
  }

  return chunks;
}

export function chunkDocuments(documents: KnowledgeDocument[]): KnowledgeChunk[] {
  const all: KnowledgeChunk[] = [];
  for (const doc of documents) {
    if (doc.format === "markdown") {
      all.push(...chunkMarkdown(doc));
    } else {
      all.push(...chunkJson(doc));
    }
  }
  return all;
}
