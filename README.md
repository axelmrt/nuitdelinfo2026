# 🏛️ Musée des Inventions — 2006 à 2046

> Projet réalisé **seul** en une nuit lors de la **Nuit de l'Info 2026**.

🔗 **Visiter le musée : [nuitdelinfo-7f1d4a.pages.unistra.fr](https://nuitdelinfo-7f1d4a.pages.unistra.fr/)**

![Aperçu du Musée des Inventions](docs/screenshot.png)

![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-serveur%20STDIO-6E56CF)
![GitLab CI](https://img.shields.io/badge/GitLab%20CI-FC6D26?logo=gitlab&logoColor=white)

---

## 🎯 Le projet

Le thème de la Nuit de l'Info 2026 était de créer un **musée numérique des meilleures inventions de 2006 à 2046**. Il devait réunir les grandes innovations des vingt dernières années et des inventions qui pourraient voir le jour dans les vingt prochaines.

J'ai relevé deux défis :

- **Le défi principal** : réaliser un site complet et cohérent avec le thème du musée.
- **Le défi MCP** : permettre de **visiter le musée avec une IA** grâce à un serveur MCP (*Model Context Protocol*). Un assistant IA peut ainsi rechercher des inventions, consulter les fiches, comparer des innovations ou composer une visite guidée.

## ✨ Fonctionnalités

- 🖼️ **Galeries thématiques** avec recherche locale et filtres
- 📜 **33 fiches détaillées** : contexte, fonctionnement, applications, limites, perspectives et sources
- ⏳ **Frise chronologique interactive** de 2006 à 2046
- ⚖️ **Comparateur** de deux ou trois inventions
- 🧭 **Visites guidées** et **quiz**
- 🔮 **Scénarios prospectifs 2027–2046**, clairement signalés comme hypothèses
- 🤖 **Serveur MCP** pour explorer le musée depuis un assistant IA
- 📦 **Catalogue JSON public** accessible à `/data/inventions.json`

## 🤖 Visiter le musée avec une IA (MCP)

Le serveur MCP expose 9 outils en **lecture seule** :

| Outil | Rôle |
|---|---|
| `search_inventions` | Recherche par texte, galerie et période |
| `get_invention` | Lit une fiche complète |
| `list_inventions` | Liste filtrée et paginée |
| `get_timeline` | Parcourt la chronologie |
| `compare_inventions` | Compare deux ou trois inventions |
| `list_categories` | Liste les galeries |
| `get_sources` | Retourne les références |
| `explore_future` | Parcourt les scénarios prospectifs |
| `create_museum_tour` | Compose un parcours de visite |

### Connexion à un client MCP (local, STDIO)

```bash
npm install
npm run mcp:stdio
```

Exemple de configuration :

```json
{
  "mcpServers": {
    "musee-des-inventions": {
      "command": "npm",
      "args": ["run", "mcp:stdio", "--prefix", "/chemin/absolu/vers/nuitdelinfo2026"]
    }
  }
}
```

> ℹ️ Le site est hébergé sur GitLab Pages, qui ne sert que des fichiers statiques. Le serveur MCP fonctionne donc **en local**. Pour un endpoint MCP distant (Streamable HTTP), il faudrait héberger `packages/mcp/` sur une plateforme compatible Node.js ou conteneurs.

## 🛠️ Stack technique

- **Next.js** (App Router, export statique) et **TypeScript**
- **Monorepo npm workspaces** : `apps/` et `packages/`
- **Model Context Protocol** : serveur STDIO
- **GitLab CI/CD** et **GitLab Pages** pour le déploiement

## 🚀 Démarrage rapide

**Prérequis :** Node.js 20.9 ou supérieur (22 ou 24 recommandé) et npm.

```bash
npm install
npm run dev
```

Puis ouvrir [http://localhost:3000](http://localhost:3000).

| Commande | Rôle |
|---|---|
| `npm run validate:catalog` | Vérifie le catalogue |
| `npm run typecheck` | Vérifie les types TypeScript |
| `npm run export:catalog` | Génère le JSON statique |
| `npm run build -w @museum/web` | Génère l'export statique dans `apps/web/out` |
| `npm run mcp:stdio` | Démarre le serveur MCP local |

## 📁 Structure

```text
apps/web/              Site Next.js en export statique
  app/                 Pages, sitemap et robots
  components/          Interface du musée
  public/data/         Catalogue JSON généré au build
packages/catalog/      Source de vérité documentaire (fiches)
packages/mcp/          Serveur MCP et entrée STDIO
scripts/               Validation et export du catalogue
docs/                  Documentation et captures
.gitlab-ci.yml         Pipeline de déploiement GitLab Pages
```

Le catalogue (`packages/catalog`) est l'**unique source de données**. Le site et le serveur MCP l'utilisent tous les deux, ce qui évite toute duplication.

## 📚 Méthode documentaire

Chaque fiche contient une date clé, sa nature, son domaine, son niveau de maturité, son contexte, son fonctionnement, ses applications, ses limites, ses perspectives et **au moins une source**. Les projections 2027–2046 sont explicitement présentées comme des **hypothèses**.

## 🔄 Déploiement

Le développement et la CI se font sur **GitLab Unistra**. Ce dépôt GitHub en est un **miroir**, donc le fichier `.gitlab-ci.yml` ne s'exécute pas ici.

À chaque push sur la branche par défaut, le pipeline GitLab :

1. installe les dépendances ;
2. vérifie le catalogue et les types ;
3. génère `inventions.json` ;
4. construit le site Next.js en mode `output: export` ;
5. vérifie la présence de `index.html` et publie sur GitLab Pages.

<details>
<summary>Variables CI facultatives</summary>

- `NEXT_BASE_PATH` : force le préfixe d'URL (par exemple `/mon-projet`). Par défaut, il est déduit de `CI_PAGES_URL`.
- `NEXT_PUBLIC_SITE_URL` : URL canonique personnalisée (domaine personnalisé). Par défaut, c'est `CI_PAGES_URL`.

</details>

## 👤 Auteur

**Axel M.** — projet réalisé en solo : conception, développement, contenu documentaire et serveur MCP.

[GitHub](https://github.com/axelmrt)

## 📄 Licence

Distribué sous licence MIT. Voir le fichier [LICENSE](LICENSE).

