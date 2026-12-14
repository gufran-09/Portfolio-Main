export interface EnvironmentConfig {
  awsRegion: string;
  bedrockModelId: string;
  maxOutputTokens: number;
  temperature: number;
  requestTimeoutMs: number;
  maxMessageLength: number;
  maxHistoryTurns: number;
  maxContextTokensApprox: number;
  allowedOrigins: string[];
  knowledgeDir: string;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

function parseFloatRange(raw: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

export function getConfig(): EnvironmentConfig {
  const originsRaw =
    process.env.ALLOWED_ORIGINS ||
    "https://gufranahmed.com,https://www.gufranahmed.com,http://localhost:3000,http://localhost:3001";

  return {
    awsRegion: process.env.AWS_REGION || process.env.BEDROCK_REGION || "ap-south-1",
    bedrockModelId: process.env.BEDROCK_MODEL_ID || "mistral.ministral-3-8b-instruct",
    maxOutputTokens: parsePositiveInt(process.env.BEDROCK_MAX_TOKENS, 450),
    temperature: parseFloatRange(process.env.BEDROCK_TEMPERATURE, 0.35, 0, 1),
    requestTimeoutMs: parsePositiveInt(process.env.BEDROCK_TIMEOUT_MS, 18000),
    maxMessageLength: parsePositiveInt(process.env.MAX_MESSAGE_LENGTH, 1000),
    maxHistoryTurns: parsePositiveInt(process.env.MAX_HISTORY_TURNS, 8),
    maxContextTokensApprox: parsePositiveInt(process.env.MAX_CONTEXT_TOKENS, 2200),
    allowedOrigins: originsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    knowledgeDir: process.env.KNOWLEDGE_DIR || "",
  };
}
