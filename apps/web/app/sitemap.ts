import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://votre-domaine.fr").replace(/\/$/, "");
  return [
    { url: base, lastModified: new Date("2026-12-03"), changeFrequency: "monthly", priority: 1 },
    { url: `${base}/mcp-guide`, lastModified: new Date("2026-12-03"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/api/inventions`, lastModified: new Date("2026-12-03"), changeFrequency: "monthly", priority: 0.4 }
  ];
}
