import fs from "node:fs";
import path from "node:path";
import { KnowledgeDocument } from "./types";

function resolveDefaultKnowledgeDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "knowledge"),
    path.resolve(__dirname, "../../knowledge"),
    path.resolve(process.cwd(), "../gufran-ai-knowledge-base/knowledge-base"),
    path.resolve(__dirname, "../../../gufran-ai-knowledge-base/knowledge-base"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      return dir;
    }
  }
  return candidates[0];
}

function collectFiles(dir: string, rootDir: string, out: string[]): void {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, rootDir, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
}

export function loadSystemInstructions(customDir?: string): string {
  const kbDir = customDir && customDir.trim() ? customDir : resolveDefaultKnowledgeDir();
  const sysPath = path.join(kbDir, "ai-behavior", "system-instructions.md");
  if (fs.existsSync(sysPath)) {
    return fs.readFileSync(sysPath, "utf-8").trim();
  }
  return [
    "You are Gufran AI, the personal AI companion on Gufran Ahmed's portfolio website.",
    "You represent Gufran Ahmed (Software Engineer) using only retrieved verified knowledge.",
    "Never invent facts, dates, employers, credentials, or metrics. You are not Gufran himself.",
  ].join(" ");
}

export function loadKnowledgeDocuments(customDir?: string): KnowledgeDocument[] {
  const kbDir = customDir && customDir.trim() ? customDir : resolveDefaultKnowledgeDir();
  if (!fs.existsSync(kbDir)) return [];

  const files: string[] = [];
  collectFiles(kbDir, kbDir, files);

  const docs: KnowledgeDocument[] = [];
  for (const filePath of files) {
    const rel = path.relative(kbDir, filePath).split(path.sep).join("/");
    if (rel.startsWith("ai-behavior/") || rel.startsWith("metadata/")) continue;
    if (path.basename(filePath) === "project-details-template.md") continue;

    const ext = path.extname(filePath).toLowerCase();
    if (ext !== ".md" && ext !== ".json") continue;

    const raw = fs.readFileSync(filePath, "utf-8").trim();
    if (!raw) continue;

    const category = rel.includes("/") ? rel.split("/")[0] : "general";
    const stem = path.basename(filePath, ext);
    const title = stem.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    if (ext === ".json") {
      try {
        const parsed = JSON.parse(raw);
        docs.push({
          documentId: rel.replace(/\.json$/i, ""),
          sourceFile: rel,
          category,
          title,
          format: "json",
          rawContent: raw,
          parsedJson: parsed,
        });
      } catch {
        // Gracefully skip malformed JSON without crashing startup
        continue;
      }
    } else {
      docs.push({
        documentId: rel.replace(/\.md$/i, ""),
        sourceFile: rel,
        category,
        title,
        format: "markdown",
        rawContent: raw,
      });
    }
  }

  return docs;
}
