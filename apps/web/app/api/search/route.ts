import { searchInventions, categories } from "@museum/catalog";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const category = url.searchParams.get("category") ?? undefined;
  const fromYear = Number(url.searchParams.get("from") ?? "2006");
  const toYear = Number(url.searchParams.get("to") ?? "2046");
  const includeFuture = url.searchParams.get("future") === "true";
  if (category && !categories.includes(category as (typeof categories)[number])) return Response.json({ error: "Galerie inconnue", allowed: categories }, { status: 400 });
  if (!Number.isInteger(fromYear) || !Number.isInteger(toYear) || fromYear < 2006 || toYear > 2046 || fromYear > toYear) return Response.json({ error: "Plage d'années invalide (2006–2046)" }, { status: 400 });
  const results = searchInventions(q, { category, fromYear, toYear, includeFuture });
  return Response.json({ query: q, total: results.length, results });
}
