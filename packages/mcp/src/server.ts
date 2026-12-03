import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  categories,
  compareInventions,
  getInvention,
  getTimeline,
  futureInventions,
  inventions,
  searchInventions,
  type Invention
} from "@museum/catalog";

function asText(value: unknown) {
  return JSON.stringify(value, null, 2);
}

function markdownFor(item: Invention) {
  return [
    `# ${item.name}`,
    `**${item.dateLabel}** · ${item.category} · ${item.status}`,
    "",
    `> ${item.summary}`,
    "",
    "## Contexte",
    item.context,
    "",
    "## Principe de fonctionnement",
    item.principle,
    "",
    "## Applications",
    ...item.applications.map((entry) => `- ${entry}`),
    "",
    "## Limites et défis",
    ...item.limitations.map((entry) => `- ${entry}`),
    "",
    "## Perspectives",
    item.outlook,
    "",
    "## Sources",
    ...item.sources.map((source) => `- [${source.label}](${source.url}) — ${source.organization} (${source.kind})`),
    item.type === "projection" ? "\n_Projection prospective : l'horizon est une hypothèse éditoriale, pas une prédiction garantie._" : ""
  ].join("\n");
}

export function createMuseumServer() {
  const server = new McpServer({ name: "musee-des-inventions", version: "1.0.0" });

  server.registerTool(
    "search_inventions",
    {
      title: "Rechercher dans le musée",
      description: "Recherche les inventions par nom, mot-clé, domaine ou application. Les projections futures sont exclues par défaut.",
      inputSchema: z.object({
        query: z.string().describe("Texte ou mots-clés à rechercher"),
        category: z.enum(categories).optional().describe("Filtrer par galerie"),
        fromYear: z.number().int().min(2006).max(2046).optional(),
        toYear: z.number().int().min(2006).max(2046).optional(),
        includeFuture: z.boolean().default(false).describe("Inclure les scénarios prospectifs")
      }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ query, category, fromYear, toYear, includeFuture }) => {
      const results = searchInventions(query, { category, fromYear, toYear, includeFuture });
      return { content: [{ type: "text", text: asText({ total: results.length, results }) }] };
    }
  );

  server.registerTool(
    "get_invention",
    {
      title: "Lire une fiche d'invention",
      description: "Renvoie la fiche complète d'une invention ou d'un scénario futur à partir de son identifiant stable.",
      inputSchema: z.object({ id: z.string().describe("Identifiant de la pièce, par exemple transformer-architecture") }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ id }) => {
      const item = getInvention(id);
      if (!item) return { isError: true, content: [{ type: "text", text: `Aucune pièce avec l'identifiant « ${id} ». Utilisez list_inventions ou search_inventions.` }] };
      return { content: [{ type: "text", text: markdownFor(item) }] };
    }
  );

  server.registerTool(
    "list_inventions",
    {
      title: "Lister les pièces du musée",
      description: "Parcourt le catalogue avec des filtres de galerie, de période et de statut prospectif.",
      inputSchema: z.object({
        category: z.enum(categories).optional(),
        fromYear: z.number().int().min(2006).max(2046).optional(),
        toYear: z.number().int().min(2006).max(2046).optional(),
        includeFuture: z.boolean().default(false),
        limit: z.number().int().min(1).max(50).default(20),
        offset: z.number().int().min(0).default(0)
      }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ category, fromYear, toYear, includeFuture, limit, offset }) => {
      const all = searchInventions("", { category, fromYear, toYear, includeFuture });
      return { content: [{ type: "text", text: asText({ total: all.length, offset, limit, results: all.slice(offset, offset + limit).map((item) => ({ id: item.id, name: item.name, dateLabel: item.dateLabel, category: item.category, type: item.type, status: item.status, summary: item.summary })) }) }] };
    }
  );

  server.registerTool(
    "get_timeline",
    {
      title: "Explorer la chronologie",
      description: "Renvoie les jalons du musée dans une plage d'années, avec les projections facultatives.",
      inputSchema: z.object({
        fromYear: z.number().int().min(2006).max(2046).default(2006),
        toYear: z.number().int().min(2006).max(2046).default(2046),
        includeFuture: z.boolean().default(true)
      }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ fromYear, toYear, includeFuture }) => ({ content: [{ type: "text", text: asText(getTimeline(fromYear, toYear, includeFuture)) }] })
  );

  server.registerTool(
    "compare_inventions",
    {
      title: "Comparer des inventions",
      description: "Compare deux ou trois pièces sur leur principe, leur maturité, leurs applications, leurs limites et leurs sources.",
      inputSchema: z.object({ ids: z.array(z.string()).min(2).max(3).describe("Deux ou trois identifiants de pièces") }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ ids }) => {
      const result = compareInventions(ids);
      const missing = ids.filter((id) => !result.some((item) => item.id === id));
      return { content: [{ type: "text", text: asText({ results: result, unknownIds: missing, note: "Les scénarios prospectifs sont des hypothèses et ne sont pas comparables à des technologies déjà déployées sans tenir compte de leur maturité." }) }] };
    }
  );

  server.registerTool(
    "list_categories",
    {
      title: "Lister les galeries",
      description: "Renvoie les galeries thématiques du musée avec leurs nombres de pièces.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async () => ({ content: [{ type: "text", text: asText(categories.map((category) => ({ category, count: inventions.filter((item) => item.category === category).length }))) }] })
  );

  server.registerTool(
    "get_sources",
    {
      title: "Consulter les sources",
      description: "Renvoie les références documentaires associées à une pièce, ou toutes les références du catalogue.",
      inputSchema: z.object({ id: z.string().optional().describe("Identifiant de pièce facultatif") }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ id }) => {
      const chosen = id ? inventions.filter((item) => item.id === id) : inventions;
      if (id && chosen.length === 0) return { isError: true, content: [{ type: "text", text: `Identifiant inconnu : ${id}` }] };
      return { content: [{ type: "text", text: asText(chosen.flatMap((item) => item.sources.map((source) => ({ invention: item.name, id: item.id, ...source })))) }] };
    }
  );

  server.registerTool(
    "explore_future",
    {
      title: "Explorer le laboratoire du futur",
      description: "Parcourt les scénarios 2027–2046 et distingue leur niveau de confiance. Les horizons sont des choix prospectifs, pas des prédictions.",
      inputSchema: z.object({
        fromYear: z.number().int().min(2027).max(2046).default(2027),
        toYear: z.number().int().min(2027).max(2046).default(2046),
        category: z.enum(categories).optional()
      }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ fromYear, toYear, category }) => {
      const results = futureInventions.filter((item) => item.year <= toYear && (item.endYear ?? item.year) >= fromYear && (!category || item.category === category));
      return { content: [{ type: "text", text: asText({ disclaimer: "Scénarios prospectifs éditoriaux : les sources documentent des trajectoires ou précurseurs, pas les dates annoncées.", total: results.length, results }) }] };
    }
  );

  server.registerTool(
    "create_museum_tour",
    {
      title: "Composer une visite guidée",
      description: "Crée un parcours documentaire à partir d'une galerie et d'une durée, avec un ordre de visite suggéré.",
      inputSchema: z.object({
        category: z.enum(categories).optional(),
        durationMinutes: z.number().int().min(5).max(60).default(15),
        includeFuture: z.boolean().default(false),
        focus: z.string().optional().describe("Angle de visite facultatif, par exemple impacts sociaux ou science fondamentale")
      }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ category, durationMinutes, includeFuture, focus }) => {
      const source = searchInventions("", { category, includeFuture });
      const count = Math.max(2, Math.min(8, Math.round(durationMinutes / 4)));
      const selected = source.slice(0, count);
      return { content: [{ type: "text", text: asText({ title: category ? `Visite : ${category}` : "Visite générale du musée", durationMinutes, focus: focus ?? "Comprendre les ruptures et les continuités", suggestedOrder: selected.map((item, index) => ({ stop: index + 1, id: item.id, name: item.name, year: item.year, summary: item.summary })), reminder: "Adapter les commentaires au niveau du visiteur et distinguer les faits historiques des scénarios prospectifs." }) }] };
    }
  );

  server.registerResource(
    "museum-catalogue",
    "museum://catalogue",
    { title: "Catalogue intégral du Musée des Inventions", description: "Catalogue JSON des pièces historiques et prospectives, avec sources et statuts.", mimeType: "application/json" },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: "application/json", text: asText(inventions) }] })
  );

  for (const item of inventions) {
    server.registerResource(
      `invention-${item.id}`,
      `museum://inventions/${item.id}`,
      { title: item.name, description: `${item.dateLabel} · ${item.category}`, mimeType: "text/markdown" },
      async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: markdownFor(item) }] })
    );
  }

  server.registerPrompt(
    "visite-guidee",
    {
      title: "Visite guidée du musée",
      description: "Prépare une visite claire, progressive et sourcée du Musée des Inventions.",
      argsSchema: z.object({ theme: z.string().optional(), level: z.enum(["curieux", "lycée", "université", "expert"]).default("curieux"), durationMinutes: z.number().int().min(5).max(60).default(15) })
    },
    ({ theme, level, durationMinutes }) => ({ messages: [{ role: "user" as const, content: { type: "text" as const, text: `Tu es médiateur scientifique du Musée des Inventions. Prépare une visite de ${durationMinutes} minutes, niveau ${level}, thème : ${theme ?? "panorama général"}. Utilise les ressources museum://catalogue et les fiches museum://inventions/... pour vérifier chaque fait. Cite les sources et signale clairement toute projection future.` } }] })
  );

  server.registerPrompt(
    "analyse-critique-invention",
    {
      title: "Analyse critique d'une invention",
      description: "Fournit un cadre pour analyser une invention en équilibrant promesses, limites et sources.",
      argsSchema: z.object({ inventionId: z.string(), angle: z.string().optional() })
    },
    ({ inventionId, angle }) => ({ messages: [{ role: "user" as const, content: { type: "text" as const, text: `Analyse la pièce ${inventionId} du Musée des Inventions. Lis sa ressource museum://inventions/${inventionId}. Angle demandé : ${angle ?? "scientifique, historique, social et éthique"}. Distingue faits établis, interprétations et scénarios ; cite les sources de la fiche et ne complète pas par des faits non sourcés.` } }] })
  );

  return server;
}
