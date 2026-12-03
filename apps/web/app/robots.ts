import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://votre-domaine.fr").replace(/\/$/, "");
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/mcp" }], sitemap: `${base}/sitemap.xml` };
}
