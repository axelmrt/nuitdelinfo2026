import { getInvention } from "@museum/catalog";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const invention = getInvention(slug);
  if (!invention) return Response.json({ error: "Invention introuvable" }, { status: 404 });
  return Response.json(invention);
}
