# Musée des Inventions — 2006 à 2046

Un musée numérique francophone consacré aux grandes innovations de 2006 à 2026 et aux scénarios technologiques possibles jusqu'en 2046. Le dépôt contient le site, le catalogue documentaire, une API JSON et un serveur MCP en deux modes : distant (Streamable HTTP) et local (STDIO).

> Le catalogue fourni est une première collection éditoriale structurée, et non une encyclopédie exhaustive. Les scénarios 2027–2046 sont explicitement présentés comme des hypothèses : les sources associées documentent les recherches précurseurs, pas les dates futures proposées.

## Contenu

- **Site web** — Next.js App Router, expérience sombre de musée, galeries, recherche, filtres, fiches détaillées, comparateur de trois pièces, frise interactive, visites guidées par thèmes, quiz et espace de connexion IA.
- **Catalogue unique** — 33 fiches structurées dans `packages/catalog/src/index.ts` (historique et prospective), partagées entre le site, l'API et le serveur MCP.
- **API publique en lecture seule** — `/api/inventions`, `/api/inventions/:id` et `/api/search`.
- **MCP distant** — endpoint Streamable HTTP à `/mcp`, intégré au serveur Next.js.
- **MCP local** — serveur STDIO démarré par `npm run mcp:stdio`.
- **Documentation** — page `/mcp-guide` et guide de configuration ci-dessous.

## Prérequis

- Node.js **20.9 ou supérieur** (Node.js 22 ou 24 recommandé).
- npm récent.
- Accès Internet pendant l'installation des dépendances.

## Démarrage local

Depuis la racine du dépôt :

```bash
npm install
npm run dev
```

Ouvrir ensuite `http://localhost:3000`.

Commandes utiles :

```bash
npm run build       # compile le site Next.js
npm run start       # démarre le site compilé
npm run mcp:stdio   # démarre le serveur MCP local (STDIO)
npm run validate:catalog  # vérifie le catalogue
```

## Connecter un client MCP en local (STDIO)

Le serveur local est utile pour un client qui sait démarrer un processus sur la même machine. Il ne nécessite aucun port réseau.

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

Le chemin doit pointer vers la racine de ce dépôt, après `npm install`. Les paramètres exacts de configuration peuvent varier selon le client MCP.

**Important :** le protocole utilise STDOUT. Le serveur envoie ses journaux sur STDERR afin de ne pas corrompre les messages JSON-RPC.

## Connecter un client MCP distant (Streamable HTTP)

Le site expose son serveur MCP à :

```text
https://VOTRE-DOMAINE/mcp
```

L'endpoint utilise le transport Streamable HTTP du SDK MCP TypeScript v2. Les clients doivent supporter le transport HTTP MCP correspondant. Cette route ne donne pas un accès navigateur pilotable : elle expose les données et les outils MCP. Pour un agent qui doit cliquer et naviguer visuellement sur les pages, ajouter un navigateur automatisé tel que Playwright dans le client ou dans une couche d'agent séparée.

### Protection par jeton

Par défaut, le catalogue MCP est en lecture seule et peut être public. Pour exiger une authentification Bearer, définissez la variable d'environnement `MCP_API_TOKEN` sur le déploiement et utilisez le même jeton dans le client :

```text
Authorization: Bearer VOTRE_JETON_LONG_ALEATOIRE
```

Ne placez jamais le jeton dans le code source, une variable `NEXT_PUBLIC_*`, ni dans le navigateur. Pour un usage public en production, ajoutez également une limitation de débit et une surveillance de disponibilité au niveau de l'hébergeur ou du reverse proxy.

## Outils MCP exposés

Tous les outils ci-dessous sont annotés en lecture seule :

| Outil | Fonction |
|---|---|
| `search_inventions` | Recherche par texte, galerie et période ; projections facultatives |
| `get_invention` | Lit une fiche complète par identifiant stable |
| `list_inventions` | Liste filtrée et paginée |
| `get_timeline` | Parcourt les jalons historiques et prospectifs |
| `compare_inventions` | Compare deux ou trois inventions |
| `list_categories` | Liste les galeries et leur volume |
| `get_sources` | Renvoie les références associées à une fiche ou au catalogue |
| `explore_future` | Parcourt les scénarios 2027–2046 |
| `create_museum_tour` | Compose un parcours de visite guidée |

### Ressources MCP

- `museum://catalogue` — catalogue JSON complet.
- `museum://inventions/{id}` — fiche individuelle au format Markdown.

### Prompts MCP

- `visite-guidee` — prépare une visite thématique, adaptée à un niveau et à une durée.
- `analyse-critique-invention` — organise une analyse critique d'une pièce du catalogue.

## API HTTP

- `GET /api/inventions` — catalogue intégral.
- `GET /api/inventions/transformer-architecture` — fiche individuelle.
- `GET /api/search?q=protéine&future=true` — recherche textuelle et filtres.

Paramètres de recherche :

- `q` : texte libre ;
- `category` : nom exact d'une galerie ;
- `from` et `to` : bornes d'années entre 2006 et 2046 ;
- `future=true` : inclut les scénarios prospectifs.

## Déploiement

### Hébergeur Node.js ou plateforme compatible Next.js

1. Pousser le dépôt sur GitHub ou un autre dépôt Git.
2. Créer un projet Next.js avec la racine du dépôt comme répertoire du projet.
3. Utiliser `npm install` et `npm run build`.
4. Définir `NEXT_PUBLIC_SITE_URL=https://votre-domaine.fr`.
5. Définir `MCP_API_TOKEN` si l'accès MCP doit être protégé.
6. Déployer l'application Node.js. L'endpoint MCP distant sera `https://votre-domaine.fr/mcp`.

### Docker

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://votre-domaine.fr -t inventions-museum .
docker run --rm -p 3000:3000 \
  -e MCP_API_TOKEN='un-jeton-long-et-aleatoire' \
  inventions-museum
```

Le mode STDIO local n'est pas démarré dans le conteneur web par défaut. Il doit être lancé séparément par le client local qui le consomme. `NEXT_PUBLIC_SITE_URL` est une variable injectée à la compilation ; fournissez-la comme argument de build.

## Structure du dépôt

```text
apps/
  web/                 Site Next.js, routes API et endpoint MCP HTTP
packages/
  catalog/             Données documentaires partagées
  mcp/                 Fabrique du serveur MCP et entrée STDIO
scripts/
  validate-catalog.ts  Vérifications de cohérence éditoriale
```

## Méthode documentaire

Chaque fiche contient :

- un jalon de date explicite (qui peut être une présentation, publication, autorisation ou commercialisation) ;
- la nature du jalon, le domaine et le statut de maturité ;
- le contexte, le principe de fonctionnement, les applications, les limites et les perspectives ;
- au moins une source accessible directement.

Les dates de présentation, de découverte scientifique, de première démonstration, d'autorisation et de diffusion ne sont pas interchangeables. Le site conserve un libellé de date pour préciser le jalon retenu. Les projections sont filtrées à part et accompagnées d'un niveau de confiance et d'un avertissement visible.

## Pistes pour la suite

- Enrichir les fiches historiques avec plus de sources primaires, DOI, brevets et crédits iconographiques.
- Ajouter un processus éditorial avec révision scientifique et historique.
- Ajouter un stockage PostgreSQL/CMS pour les contributions et mises à jour régulières.
- Ajouter une véritable scène 3D manipulable (Three.js) et des modèles 3D dont les droits sont vérifiés.
- Ajouter des tests d'intégration MCP avec MCP Inspector et des tests de bout en bout du site.
- Ajouter un mécanisme d'authentification OAuth si le serveur MCP doit être utilisé par un service tiers à large échelle.

## Références techniques

- [Documentation Next.js App Router](https://nextjs.org/docs/app)
- [Documentation MCP TypeScript SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/)
- [MCP TypeScript SDK – Streamable HTTP](https://ts.sdk.modelcontextprotocol.io/v2/serving/http)
- [MCP TypeScript SDK – STDIO](https://ts.sdk.modelcontextprotocol.io/v2/serving/stdio)
