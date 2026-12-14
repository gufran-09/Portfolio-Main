import { ConversationTurn } from "../llm/bedrock-client";

export interface ValidatedChatInput {
  conversationId: string;
  message: string;
  history: ConversationTurn[];
}

export class InputValidationError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function sanitizeText(raw: string): string {
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim();
}

export function validateChatPayload(
  body: unknown,
  limits: { maxMessageLength: number; maxHistoryTurns: number }
): ValidatedChatInput {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new InputValidationError("Request body must be a JSON object.");
  }

  const record = body as Record<string, unknown>;
  const rawConvId = typeof record.conversationId === "string" ? sanitizeText(record.conversationId) : "";
  const conversationId =
    rawConvId && /^[a-zA-Z0-9_-]{4,80}$/.test(rawConvId) ? rawConvId : `conv-${Date.now()}`;

  if (typeof record.message !== "string") {
    throw new InputValidationError("Message must be a non-empty string.");
  }

  const message = sanitizeText(record.message);
  if (!message) {
    throw new InputValidationError("Message cannot be empty.");
  }
  if (message.length > limits.maxMessageLength) {
    throw new InputValidationError(
      `Message exceeds maximum length of ${limits.maxMessageLength} characters.`
    );
  }

  const history: ConversationTurn[] = [];
  if (record.history !== undefined) {
    if (!Array.isArray(record.history)) {
      throw new InputValidationError("History must be an array.");
    }
    const sliced = record.history.slice(-limits.maxHistoryTurns);
    for (const item of sliced) {
      if (!item || typeof item !== "object") continue;
      const turn = item as Record<string, unknown>;
      if ((turn.role === "user" || turn.role === "assistant") && typeof turn.content === "string") {
        const cleaned = sanitizeText(turn.content).slice(0, 1500);
        if (cleaned) {
          history.push({ role: turn.role, content: cleaned });
        }
      }
    }
  }

  return { conversationId, message, history };
}

export function resolveCorsOrigin(
  requestOrigin: string | undefined,
  allowedOrigins: string[]
): string {
  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    return requestOrigin;
  }
  return allowedOrigins[0] || "https://gufranahmed.com";
}
