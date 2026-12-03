import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createMuseumServer } from "./server.js";

// STDOUT is reserved for MCP JSON-RPC. Use stderr for logs.
void serveStdio(createMuseumServer);
console.error("Musée des Inventions MCP — serveur local STDIO prêt.");
