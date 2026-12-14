const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does",
  "for", "from", "has", "have", "he", "her", "his", "how", "i", "in", "is",
  "it", "me", "my", "of", "on", "or", "she", "tell", "that", "the", "their",
  "this", "to", "was", "what", "when", "where", "which", "who", "with", "you",
  "your", "about",
]);

const SYNONYMS: Record<string, string[]> = {
  gufran: ["profile", "biography", "ahmed", "engineer"],
  aws: ["cloud", "lambda", "serverless", "amplify", "ec2", "s3", "builder"],
  cloud: ["aws", "docker", "serverless", "cloudflare", "infrastructure"],
  backend: ["java", "spring", "boot", "node", "express", "api", "rest", "postgres", "postgresql", "database"],
  technology: ["tech", "stack", "skills", "backend", "tools"],
  preferred: ["preferences", "focus", "primary"],
  java: ["spring", "boot", "nptel", "backend"],
  project: ["projects", "flyout", "aegis", "catering", "freshtiffin", "ascend"],
  projects: ["project", "flyout", "aegis", "catering", "freshtiffin", "ascend"],
  catering: ["freshtiffin", "stripe", "subscription", "meal"],
  education: ["college", "vardhaman", "btech", "cgpa", "school", "intermediate", "chaitanya"],
  educational: ["education", "college", "vardhaman", "btech", "cgpa", "school", "intermediate"],
  certification: ["certifications", "aws", "oracle", "nptel", "badge"],
  certifications: ["certification", "aws", "oracle", "nptel", "badge"],
  contact: ["email", "github", "linkedin", "reach", "hire", "internship"],
  internship: ["internships", "hire", "available", "experience", "work"],
  leadership: ["leader", "aws", "student", "builder", "group", "community"],
  responsibilities: ["leadership", "leader", "role", "experience"],
  achievement: ["achievements", "hackathon", "runner", "winner", "festronix", "webathon"],
  achievements: ["achievement", "hackathon", "runner", "winner", "festronix", "webathon"],
};

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text: string): string[] {
  if (!text) return [];
  return normalizeText(text)
    .split(" ")
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

export function expandQueryTokens(tokens: string[]): string[] {
  const out = new Set<string>(tokens);
  for (const tok of tokens) {
    const syns = SYNONYMS[tok];
    if (syns) {
      for (const s of syns) out.add(s);
    }
  }
  return Array.from(out);
}
