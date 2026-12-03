# Musée des Inventions — 2006 à 2046

Musée numérique francophone consacré aux grandes innovations de 2006 à 2026 et aux scénarios technologiques possibles jusqu'en 2046. Le dépôt contient le site statique, le catalogue documentaire et un serveur MCP local (STDIO).

> Important : GitLab Pages héberge des fichiers statiques. Le site publié fonctionne sans serveur Node.js. Le MCP distant Streamable HTTP est hébergé séparément sur Cloudflare Workers ; il lit le catalogue JSON publié par GitLab Pages.

## Contenu

- **Site web statique** — Next.js App Router exporté en HTML/CSS/JavaScript : galeries, recherche locale, filtres, fiches, comparateur, frise interactive, visites guidées, quiz et documentation IA.
- **Catalogue unique** — 33 fiches structurées dans `packages/catalog/src/index.ts`.
- **Catalogue JSON public** — généré dans `apps/web/public/data/inventions.json`, consultable à `/data/inventions.json`.
- **MCP local** — serveur STDIO démarré par `npm run mcp:stdio`.
- **Documentation** — page `/mcp-guide/` expliquant le catalogue public et la connexion MCP locale.

## Prérequis

- Node.js 20.9 ou supérieur (Node.js 22 ou 24 recommandé).
- npm.

## Démarrage local

Depuis la racine du dépôt :

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:3000`.

Commandes utiles :

```bash
npm run validate:catalog  # vérifie le catalogue
npm run typecheck         # vérifie les types TypeScript
npm run export:catalog    # génère le JSON statique
npm run build -w @museum/web  # génère l'export statique Next.js dans apps/web/out
npm run mcp:stdio         # démarre le serveur MCP local
```

## Déploiement GitLab Pages

Le dépôt contient un `.gitlab-ci.yml` qui :

1. installe les dépendances ;
2. vérifie le catalogue et les types ;
3. génère `apps/web/public/data/inventions.json` ;
4. construit Next.js en mode `output: export` ;
5. copie le dossier `apps/web/out/` dans `public/` ;
6. publie `public/` avec GitLab Pages lorsque la branche par défaut est mise à jour.

### Réglages GitLab

1. Dans **Settings → General → Visibility, project features, permissions**, activez **Pages** si ce n'est pas déjà fait.
2. Vérifiez qu'un GitLab Runner est disponible pour le projet.
3. Ajoutez le fichier `.gitlab-ci.yml` à la racine et poussez sur la branche par défaut.
4. Consultez **Deploy → Pages** pour obtenir l'URL publique.

Le pipeline déduit automatiquement le sous-chemin de `CI_PAGES_URL`. Cela fonctionne aussi bien lorsque GitLab sert le site à la racine d'un domaine Pages unique que lorsqu'il utilise un chemin de projet.

Variables facultatives dans **Settings → CI/CD → Variables** :

- `NEXT_BASE_PATH` : pour forcer manuellement le préfixe d'URL, par exemple `/mon-projet`. Laisser non défini pour utiliser le chemin déduit de `CI_PAGES_URL`.
- `NEXT_PUBLIC_SITE_URL` : URL canonique publique personnalisée (utile si un domaine personnalisé est configuré). Si absente, le pipeline utilise `CI_PAGES_URL`.

GitLab Pages doit recevoir un fichier `index.html` à la racine du dossier publié. Le pipeline vérifie sa présence avant de publier.

## Accès aux données et à l'IA

### Catalogue public

Après publication :

```text
https://VOTRE-SITE-PAGES/data/inventions.json
```

Ce fichier est un instantané statique du catalogue au moment du build. Les recherches et filtres du site s'exécutent côté navigateur à partir des données intégrées dans l'application.

### Serveur MCP local (STDIO)

Le serveur MCP peut être utilisé par un client qui lance un processus local sur la même machine :

```bash
npm install
npm run mcp:stdio
```

Exemple de configuration générique :

```json
{
  "mcpServers": {
    "musee-des-inventions": {
      "command": "npm",
      "args": [
        "run",
        "mcp:stdio",
        "--prefix",
        "/chemin/absolu/vers/inventions-museum"
      ]
    }
  }
}
```

### MCP distant Streamable HTTP

GitLab Pages ne peut pas héberger `/mcp`. Le serveur distant Streamable HTTP se trouve dans `apps/mcp-worker/` et se déploie séparément sur Cloudflare Workers. Ne configurez pas un client distant avec l’URL GitLab Pages : utilisez l’URL `*.workers.dev` fournie après le déploiement, suivie de `/mcp`.

## Outils MCP locaux

- `search_inventions` — recherche par texte, galerie et période ;
- `get_invention` — lit une fiche complète ;
- `list_inventions` — liste filtrée et paginée ;
- `get_timeline` — parcourt la chronologie ;
- `compare_inventions` — compare deux ou trois inventions ;
- `list_categories` — liste les galeries ;
- `get_sources` — retourne les références ;
- `explore_future` — parcourt les scénarios prospectifs ;
- `create_museum_tour` — compose un parcours de visite.

Les outils MCP sont en lecture seule.

## Structure

```text
apps/web/                 Site Next.js en export statique
  app/                    Pages, sitemap et robots
  components/             Interface du musée
  public/data/             Catalogue JSON généré au build
packages/catalog/         Source de vérité documentaire
packages/mcp/             Serveur MCP et entrée STDIO
scripts/                  Validation et export JSON
.gitlab-ci.yml            Pipeline GitLab Pages
```

## Méthode documentaire

Chaque fiche contient un jalon de date explicite, sa nature, son domaine, son statut de maturité, le contexte, le fonctionnement, les applications, les limites, les perspectives et au moins une source. Les projections 2027–2046 sont signalées comme hypothèses.

## Serveur MCP distant pour le défi « IA qu'à demander »

Le dossier `apps/mcp-worker/` contient un serveur MCP Streamable HTTP déployable sur Cloudflare Workers. Il lit le catalogue public de GitLab Pages à `https://nuitdelinfo-7f1d4a.pages.unistra.fr/data/inventions.json` : les outils distants interrogent donc les données réellement exposées par le site, et non une démo séparée.

Le endpoint public `/mcp` permet de rechercher, consulter, comparer et explorer les inventions, ainsi que de composer une visite guidée. Le endpoint protégé `/mcp-admin` ajoute `proposer_invention_a_moderer`, qui crée une issue GitLab après authentification Bearer et confirmation explicite ; l'invention n'est jamais publiée automatiquement.

Voir [`apps/mcp-worker/README.md`](apps/mcp-worker/README.md) pour le développement local, les secrets Cloudflare, le déploiement CI/CD, la connexion d'un client MCP et la démo du défi.


## Visuels des inventions

Chaque fiche possède une requête de recherche visuelle (`imageSearchTerms`). À l’affichage, le site interroge l’API de Wikimedia Commons à la demande (chargement différé et deux requêtes simultanées maximum), puis affiche une miniature accompagnée d’un lien vers la page du fichier, son auteur et sa licence lorsque ces métadonnées sont disponibles. Les visuels ne sont pas copiés ni hébergés par le musée : ils restent servis par Wikimedia Commons. Les images des projections futures représentent des technologies précurseurs ou des concepts, et ne prouvent pas que le scénario annoncé se réalisera.

L’API Commons peut ne pas trouver de résultat approprié pour certains sujets. Dans ce cas, la fiche affiche un lien de recherche manuelle. Vérifier la pertinence et les conditions de réutilisation de chaque fichier avant toute diffusion hors du site. La documentation Wikimedia recommande de limiter les requêtes simultanées et d’afficher les crédits et licences fournis par les métadonnées.
