import { inventions } from "@museum/catalog";

export const dynamic = "force-static";

export async function GET() {
  return Response.json({
    name: "Musée des Inventions",
    language: "fr",
    updatedAt: "2026-12-03",
    total: inventions.length,
    historical: inventions.filter((item) => item.type !== "projection").length,
    prospective: inventions.filter((item) => item.type === "projection").length,
    note: "Catalogue éditorial non exhaustif. Les projections sont des scénarios, pas des prédictions.",
    inventions
  });
}
