import { createMcpHandler } from "@modelcontextprotocol/server";
import { createMuseumServer } from "@museum/mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handler = createMcpHandler(createMuseumServer);

async function dispatch(request: Request) {
  const configuredToken = process.env.MCP_API_TOKEN;
  if (configuredToken) {
    const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!supplied || supplied !== configuredToken) {
      return new Response(JSON.stringify({ error: "Unauthorized", message: "Un jeton MCP Bearer valide est requis." }), {
        status: 401,
        headers: { "content-type": "application/json", "www-authenticate": "Bearer" }
      });
    }
  }

  // Reject cross-origin browser requests. Native MCP clients generally omit Origin.
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originUrl = new URL(origin);
      const requestUrl = new URL(request.url);
      if (originUrl.host !== requestUrl.host) return new Response("Forbidden origin", { status: 403 });
    } catch {
      return new Response("Invalid origin", { status: 400 });
    }
  }
  return handler.fetch(request);
}

export const GET = dispatch;
export const POST = dispatch;
export const DELETE = dispatch;
