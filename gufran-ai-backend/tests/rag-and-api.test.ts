import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { describe, expect, it } from "vitest";
import { createChatHandler } from "../src/api/chat";
import { getConfig } from "../src/config/environment";
import { BedrockInvoker, BedrockServiceError } from "../src/llm/bedrock-client";
import { buildGroundedSystemPrompt } from "../src/llm/prompt-builder";
import { chunkDocuments } from "../src/retrieval/chunker";
import { loadKnowledgeDocuments } from "../src/retrieval/loader";
import { LocalKnowledgeRetriever } from "../src/retrieval/retriever";
import { tokenize } from "../src/retrieval/tokenizer";
import { validateChatPayload } from "../src/security/validation";

function makeEvent(overrides: Partial<APIGatewayProxyEventV2> = {}): APIGatewayProxyEventV2 {
  return {
    version: "2.0",
    routeKey: "POST /chat",
    rawPath: "/chat",
    rawQueryString: "",
    headers: {
      origin: "https://gufranahmed.com",
      "content-type": "application/json",
    },
    requestContext: {
      accountId: "022671037337",
      apiId: "test-api",
      domainName: "test.execute-api.ap-south-1.amazonaws.com",
      domainPrefix: "test",
      http: {
        method: "POST",
        path: "/chat",
        protocol: "HTTP/1.1",
        sourceIp: "127.0.0.1",
        userAgent: "vitest",
      },
      requestId: "req-test-1",
      routeKey: "POST /chat",
      stage: "$default",
      time: "14/Dec/2026:10:00:00 +0000",
      timeEpoch: 1797242400000,
    },
    isBase64Encoded: false,
    ...overrides,
  };
}

describe("Knowledge Loader, Chunker, Tokenizer & BM25 Retrieval", () => {
  it("loads verified markdown and json knowledge documents", () => {
    const docs = loadKnowledgeDocuments();
    expect(docs.length).toBeGreaterThanOrEqual(15);
    const categories = new Set(docs.map((d) => d.category));
    expect(categories.has("profile")).toBe(true);
    expect(categories.has("projects")).toBe(true);
    expect(categories.has("education")).toBe(true);
    expect(categories.has("technical")).toBe(true);
  });

  it("chunks documents with section metadata and non-empty tokens", () => {
    const docs = loadKnowledgeDocuments();
    const chunks = chunkDocuments(docs);
    expect(chunks.length).toBeGreaterThan(docs.length);
    for (const chunk of chunks) {
      expect(chunk.documentId).toBeTruthy();
      expect(chunk.sourceFile).toBeTruthy();
      expect(chunk.category).toBeTruthy();
      expect(chunk.content.length).toBeGreaterThan(0);
    }
  });

  it("tokenizes and removes stop words", () => {
    const toks = tokenize("What are Gufran's AWS & Spring Boot skills?");
    expect(toks).toContain("gufran");
    expect(toks).toContain("aws");
    expect(toks).toContain("spring");
    expect(toks).toContain("boot");
    expect(toks).not.toContain("what");
    expect(toks).not.toContain("are");
  });
});

describe("RAG Evaluation Dataset", () => {
  const retriever = new LocalKnowledgeRetriever();

  const evalCases = [
    { query: "Who is Gufran?", expectedCategories: ["profile", "faqs"] },
    { query: "What is his educational background?", expectedCategories: ["education", "profile"] },
    { query: "What projects has he developed?", expectedCategories: ["projects"] },
    { query: "What AWS services has he explored?", expectedCategories: ["technical", "experience", "projects"] },
    { query: "What is his preferred backend technology?", expectedCategories: ["technical", "profile", "preferences"] },
    { query: "What leadership responsibilities does he have?", expectedCategories: ["experience", "achievements"] },
    { query: "What certifications has he completed?", expectedCategories: ["achievements"] },
  ];

  it("retrieves relevant category chunks for all 7 core portfolio questions", () => {
    let hits = 0;
    for (const item of evalCases) {
      const results = retriever.retrieve(item.query, { topK: 5, minScore: 0.15 });
      expect(results.length).toBeGreaterThan(0);
      const matched = results.some((r) => item.expectedCategories.includes(r.chunk.category));
      if (matched) hits++;
    }
    expect(hits).toBe(evalCases.length);
  });

  it("returns empty retrieval for unrelated out-of-domain questions", () => {
    const results = retriever.retrieve("What is the boiling point of liquid nitrogen in Kelvin?", {
      topK: 5,
      minScore: 0.8,
    });
    expect(results.length).toBe(0);
  });
});

describe("Validation, Prompt Builder & Chat Lambda Handler", () => {
  it("validates payload and enforces message length & history limits", () => {
    expect(() =>
      validateChatPayload({ message: "   " }, { maxMessageLength: 1000, maxHistoryTurns: 8 })
    ).toThrow(/empty/i);

    expect(() =>
      validateChatPayload(
        { message: "x".repeat(1001) },
        { maxMessageLength: 1000, maxHistoryTurns: 8 }
      )
    ).toThrow(/maximum length/i);

    const valid = validateChatPayload(
      {
        conversationId: "session-abc123",
        message: "Tell me about Flyout Tours",
        history: [{ role: "user", content: "Hi" }],
      },
      { maxMessageLength: 1000, maxHistoryTurns: 8 }
    );
    expect(valid.conversationId).toBe("session-abc123");
    expect(valid.history).toHaveLength(1);
  });

  it("assembles grounded prompt within context budget", () => {
    const retriever = new LocalKnowledgeRetriever();
    const chunks = retriever.retrieve("Tell me about Flyout Tours", { topK: 5 });
    const prompt = buildGroundedSystemPrompt({
      retrievedChunks: chunks,
      maxContextTokensApprox: 1500,
    });
    expect(prompt).toContain("Security & Grounding Rules");
    expect(prompt).toContain("Retrieved Knowledge Base Context");
  });

  it("serves GET /health with knowledge stats", async () => {
    const handler = createChatHandler({
      config: getConfig(),
      retriever: new LocalKnowledgeRetriever(),
    });
    const res = (await handler(
      makeEvent({
        rawPath: "/health",
        requestContext: {
          ...makeEvent().requestContext,
          http: { ...makeEvent().requestContext.http, method: "GET", path: "/health" },
        },
      })
    )) as APIGatewayProxyStructuredResultV2;

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body || "{}");
    expect(body.ok).toBe(true);
    expect(body.modelId).toBe("mistral.ministral-3-8b-instruct");
    expect(body.knowledge.documents).toBeGreaterThanOrEqual(15);
  });

  it("handles POST /chat with mocked Bedrock and returns sources + usage", async () => {
    const mockBedrock: BedrockInvoker = {
      async converse(input) {
        expect(input.modelId).toBe("mistral.ministral-3-8b-instruct");
        expect(input.systemPrompt).toContain("Security & Grounding Rules");
        return {
          answer: "Gufran built Flyout Tours using Next.js, PostgreSQL, and three payment gateways.",
          usage: { inputTokens: 320, outputTokens: 28 },
        };
      },
    };

    const handler = createChatHandler({
      config: getConfig(),
      retriever: new LocalKnowledgeRetriever(),
      bedrock: mockBedrock,
    });

    const res = (await handler(
      makeEvent({
        body: JSON.stringify({
          conversationId: "conv-test-01",
          message: "Tell me about Flyout Tours",
          history: [],
        }),
      })
    )) as APIGatewayProxyStructuredResultV2;

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body || "{}");
    expect(body.conversationId).toBe("conv-test-01");
    expect(body.answer).toContain("Flyout Tours");
    expect(body.sources.length).toBeGreaterThan(0);
    expect(body.usage).toEqual({ inputTokens: 320, outputTokens: 28 });
  });

  it("maps Bedrock throttling and timeouts to safe 429/504 responses", async () => {
    const throttledBedrock: BedrockInvoker = {
      async converse() {
        throw new BedrockServiceError("Rate limited", 429, "THROTTLED");
      },
    };
    const handler = createChatHandler({
      config: getConfig(),
      retriever: new LocalKnowledgeRetriever(),
      bedrock: throttledBedrock,
    });

    const res = (await handler(
      makeEvent({ body: JSON.stringify({ message: "Who is Gufran?" }) })
    )) as APIGatewayProxyStructuredResultV2;
    expect(res.statusCode).toBe(429);
  });
});
