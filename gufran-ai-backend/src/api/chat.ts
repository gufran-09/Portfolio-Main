import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";
import crypto from "node:crypto";
import { EnvironmentConfig, getConfig } from "../config/environment";
import { AwsBedrockClient, BedrockInvoker, BedrockServiceError } from "../llm/bedrock-client";
import { buildGroundedSystemPrompt } from "../llm/prompt-builder";
import { LocalKnowledgeRetriever } from "../retrieval/retriever";
import { KnowledgeRetriever } from "../retrieval/types";
import {
  InputValidationError,
  resolveCorsOrigin,
  validateChatPayload,
} from "../security/validation";

export interface ChatSourceRef {
  category: string;
  documentId: string;
}

export interface ChatResponseBody {
  conversationId: string;
  answer: string;
  sources: ChatSourceRef[];
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface ChatHandlerDeps {
  config?: EnvironmentConfig;
  retriever?: KnowledgeRetriever;
  bedrock?: BedrockInvoker;
}

let cachedRetriever: KnowledgeRetriever | null = null;
let cachedBedrock: BedrockInvoker | null = null;

function getDefaultRetriever(knowledgeDir?: string): KnowledgeRetriever {
  if (!cachedRetriever) {
    cachedRetriever = new LocalKnowledgeRetriever(knowledgeDir);
  }
  return cachedRetriever;
}

function getDefaultBedrock(): BedrockInvoker {
  if (!cachedBedrock) {
    cachedBedrock = new AwsBedrockClient();
  }
  return cachedBedrock;
}

function jsonResponse(
  statusCode: number,
  body: unknown,
  corsOrigin: string,
  requestId: string
): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
      "X-Request-Id": requestId,
    },
    body: JSON.stringify(body),
  };
}

export function createChatHandler(deps: ChatHandlerDeps = {}) {
  return async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
    const config = deps.config || getConfig();
    const retriever = deps.retriever || getDefaultRetriever(config.knowledgeDir);
    const bedrock = deps.bedrock || getDefaultBedrock();

    const requestId = event.requestContext?.requestId || crypto.randomUUID();
    const method = event.requestContext?.http?.method || "POST";
    const path = event.rawPath || "/chat";
    const requestOrigin = event.headers?.origin || event.headers?.Origin;
    const corsOrigin = resolveCorsOrigin(requestOrigin, config.allowedOrigins);

    if (method === "OPTIONS") {
      return {
        statusCode: 204,
        headers: {
          "Access-Control-Allow-Origin": corsOrigin,
          "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type,Authorization",
        },
        body: "",
      };
    }

    if (method === "GET" && (path === "/health" || path === "/api/chat/health")) {
      return jsonResponse(
        200,
        {
          ok: true,
          service: "gufran-ai",
          region: config.awsRegion,
          modelId: config.bedrockModelId,
          knowledge: retriever.getStats(),
        },
        corsOrigin,
        requestId
      );
    }

    if (method !== "POST") {
      return jsonResponse(405, { detail: "Method not allowed." }, corsOrigin, requestId);
    }

    if (path !== "/chat" && path !== "/api/chat" && path !== "/api/chat/stream") {
      return jsonResponse(404, { detail: "Route not found." }, corsOrigin, requestId);
    }

    const startedAt = Date.now();
    try {
      let parsedBody: unknown;
      try {
        parsedBody = event.body ? JSON.parse(event.body) : null;
      } catch {
        throw new InputValidationError("Invalid JSON request body.");
      }

      const validated = validateChatPayload(parsedBody, {
        maxMessageLength: config.maxMessageLength,
        maxHistoryTurns: config.maxHistoryTurns,
      });

      const historyUserTexts = validated.history
        .filter((h) => h.role === "user")
        .map((h) => h.content);

      const retrieved = retriever.retrieve(validated.message, {
        topK: 5,
        minScore: 0.35,
        historyTexts: historyUserTexts,
      });

      const systemPrompt = buildGroundedSystemPrompt({
        retrievedChunks: retrieved,
        maxContextTokensApprox: config.maxContextTokensApprox,
        knowledgeDir: config.knowledgeDir,
      });

      const result = await bedrock.converse({
        modelId: config.bedrockModelId,
        region: config.awsRegion,
        systemPrompt,
        history: validated.history,
        message: validated.message,
        maxTokens: config.maxOutputTokens,
        temperature: config.temperature,
        timeoutMs: config.requestTimeoutMs,
      });

      const seenDocs = new Set<string>();
      const sources: ChatSourceRef[] = [];
      for (const item of retrieved) {
        const key = `${item.chunk.category}:${item.chunk.documentId}`;
        if (!seenDocs.has(key)) {
          seenDocs.add(key);
          sources.push({
            category: item.chunk.category,
            documentId: item.chunk.documentId,
          });
        }
      }

      const latencyMs = Date.now() - startedAt;
      console.log(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: "INFO",
          service: "gufran-ai",
          environment: process.env.DEPLOY_STAGE || "production",
          event: "gufran_ai_chat_success",
          requestId,
          route: path,
          method,
          statusCode: 200,
          durationMs: latencyMs,
          modelId: config.bedrockModelId,
          retrievedChunks: retrieved.length,
          inputTokens: result.usage.inputTokens,
          outputTokens: result.usage.outputTokens,
          latencyMs,
        })
      );

      const responseBody: ChatResponseBody = {
        conversationId: validated.conversationId,
        answer: result.answer,
        sources,
        usage: result.usage,
      };

      return jsonResponse(200, responseBody, corsOrigin, requestId);
    } catch (err: unknown) {
      const latencyMs = Date.now() - startedAt;
      if (err instanceof InputValidationError) {
        return jsonResponse(err.statusCode, { detail: err.message }, corsOrigin, requestId);
      }
      if (err instanceof BedrockServiceError) {
        console.warn(
          JSON.stringify({
            timestamp: new Date().toISOString(),
            level: "WARN",
            service: "gufran-ai",
            environment: process.env.DEPLOY_STAGE || "production",
            event: "gufran_ai_bedrock_error",
            requestId,
            route: path,
            method,
            code: String(err.code).replace(/[\r\n]/g, ""),
            statusCode: err.statusCode,
            durationMs: latencyMs,
            latencyMs,
          })
        );
        return jsonResponse(err.statusCode, { detail: err.message }, corsOrigin, requestId);
      }
      console.error(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: "ERROR",
          service: "gufran-ai",
          environment: process.env.DEPLOY_STAGE || "production",
          event: "gufran_ai_unhandled_error",
          requestId,
          route: path,
          method,
          statusCode: 500,
          durationMs: latencyMs,
          latencyMs,
        })
      );
      return jsonResponse(
        500,
        { detail: "Unexpected error while processing your request." },
        corsOrigin,
        requestId
      );
    }
  };
}

export const handler = createChatHandler();
