import type { NextConfig } from "next";

// GitLab Pages peut utiliser une URL avec ou sans sous-chemin.
// CI_PAGES_URL est fourni automatiquement dans le job Pages.
const pagesUrl = process.env.CI_PAGES_URL;
const inferredPath = pagesUrl ? new URL(pagesUrl).pathname.replace(/\/+$/, "") : "";
const configuredPath = process.env.NEXT_BASE_PATH ?? inferredPath;
const basePath = configuredPath === "/" ? "" : configuredPath.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  transpilePackages: ["@museum/catalog"],
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
