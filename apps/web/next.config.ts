import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@museum/catalog", "@museum/mcp"],
  serverExternalPackages: ["@modelcontextprotocol/server"]
};

export default nextConfig;
