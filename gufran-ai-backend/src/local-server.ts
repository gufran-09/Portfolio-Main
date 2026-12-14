import http from "node:http";
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { handler } from "./api/chat";

const PORT = Number(process.env.PORT || 8000);

const server = http.createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const rawBody = Buffer.concat(chunks).toString("utf-8");
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  const event: APIGatewayProxyEventV2 = {
    version: "2.0",
    routeKey: `${req.method || "GET"} ${url.pathname}`,
    rawPath: url.pathname,
    rawQueryString: url.search.replace(/^\?/, ""),
    headers: Object.fromEntries(
      Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : v || ""])
    ),
    requestContext: {
      accountId: "local",
      apiId: "local",
      domainName: `localhost:${PORT}`,
      domainPrefix: "localhost",
      http: {
        method: req.method || "GET",
        path: url.pathname,
        protocol: "HTTP/1.1",
        sourceIp: req.socket.remoteAddress || "127.0.0.1",
        userAgent: req.headers["user-agent"] || "local",
      },
      requestId: `local-${Date.now()}`,
      routeKey: `${req.method || "GET"} ${url.pathname}`,
      stage: "local",
      time: new Date().toISOString(),
      timeEpoch: Date.now(),
    },
    body: rawBody || undefined,
    isBase64Encoded: false,
  };

  try {
    const result = (await handler(event)) as APIGatewayProxyStructuredResultV2;
    const status = result.statusCode || 200;
    const headers = (result.headers || {}) as Record<string, string>;
    res.writeHead(status, headers);
    res.end(result.body || "");
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ detail: String((err as Error)?.message || "Internal error") }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Gufran AI Bedrock local server listening on http://localhost:${PORT}`);
});
