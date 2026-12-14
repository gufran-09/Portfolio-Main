import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface BedrockInferenceInput {
  modelId: string;
  region: string;
  systemPrompt: string;
  history: ConversationTurn[];
  message: string;
  maxTokens: number;
  temperature: number;
  timeoutMs: number;
}

export interface BedrockInferenceResult {
  answer: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

export class BedrockServiceError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface BedrockInvoker {
  converse(input: BedrockInferenceInput): Promise<BedrockInferenceResult>;
}

const TRANSIENT_ERROR_NAMES = new Set([
  "ThrottlingException",
  "ServiceUnavailableException",
  "InternalServerException",
  "TimeoutError",
]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AwsBedrockClient implements BedrockInvoker {
  private readonly clients = new Map<string, BedrockRuntimeClient>();

  private getClient(region: string): BedrockRuntimeClient {
    let client = this.clients.get(region);
    if (!client) {
      client = new BedrockRuntimeClient({ region });
      this.clients.set(region, client);
    }
    return client;
  }

  async converse(input: BedrockInferenceInput): Promise<BedrockInferenceResult> {
    const client = this.getClient(input.region);
    const messages = [
      ...input.history.map((turn) => ({
        role: turn.role,
        content: [{ text: turn.content }],
      })),
      {
        role: "user" as const,
        content: [{ text: input.message }],
      },
    ];

    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), input.timeoutMs);

      try {
        const command = new ConverseCommand({
          modelId: input.modelId,
          system: [{ text: input.systemPrompt }],
          messages,
          inferenceConfig: {
            maxTokens: input.maxTokens,
            temperature: input.temperature,
          },
        });

        const response = await client.send(command, { abortSignal: controller.signal });
        const contentBlocks = response.output?.message?.content || [];
        const answer = contentBlocks
          .map((block) => ("text" in block && typeof block.text === "string" ? block.text : ""))
          .join("")
          .trim();

        if (!answer) {
          throw new BedrockServiceError(
            "Model returned an empty response. Please try again.",
            502,
            "EMPTY_RESPONSE"
          );
        }

        return {
          answer,
          usage: {
            inputTokens: response.usage?.inputTokens ?? 0,
            outputTokens: response.usage?.outputTokens ?? 0,
          },
        };
      } catch (err: unknown) {
        lastErr = err;
        if (err instanceof BedrockServiceError) {
          throw err;
        }
        const errName = (err as { name?: string })?.name || "";
        if (errName === "AbortError") {
          if (attempt === 0) continue;
          throw new BedrockServiceError(
            "Gufran AI timed out while generating a response. Please try again.",
            504,
            "TIMEOUT"
          );
        }
        if (TRANSIENT_ERROR_NAMES.has(errName) && attempt === 0) {
          await sleep(600);
          continue;
        }
        if (errName === "ThrottlingException") {
          throw new BedrockServiceError(
            "Gufran AI is receiving high traffic right now. Please try again in a moment.",
            429,
            "THROTTLED"
          );
        }
        if (errName === "AccessDeniedException" || errName === "ValidationException") {
          throw new BedrockServiceError(
            "AI model access is not properly configured on the server.",
            503,
            "MODEL_ACCESS_ERROR"
          );
        }
        throw new BedrockServiceError(
          "Gufran AI is temporarily unavailable. Please try again shortly.",
          503,
          "BEDROCK_ERROR"
        );
      } finally {
        clearTimeout(timer);
      }
    }

    throw new BedrockServiceError(
      `Gufran AI failed to respond (${String((lastErr as Error)?.message || "unknown")}).`,
      503,
      "BEDROCK_ERROR"
    );
  }
}
