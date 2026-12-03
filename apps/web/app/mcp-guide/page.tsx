import Link from "next/link";

export const metadata = { title: "Connecter une IA au Musée des Inventions" };

const tools = [
  ["search_inventions", "Recherche par mots-clés, domaine et période."],
  ["get_invention", "Lecture complète d'une fiche par identifiant."],
  ["list_inventions", "Catalogue filtré et paginé."],
  ["get_timeline", "Chronologie historique et prospective."],
  ["compare_inventions", "Comparaison de deux ou trois inventions."],
  ["list_categories", "Liste des galeries et volumes."],
  ["get_sources", "Références documentaires associées aux fiches."],
  ["explore_future", "Scénarios prospectifs 2027–2046."],
  ["create_museum_tour", "Composition d'un parcours de visite."],
];

export default function McpGuidePage() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return <main className="guide-page">
    <header className="guide-header"><Link className="brand" href="/"><span className="brand-mark">M<span>·</span></span><span className="brand-text">MUSÉE<br/><i>DES INVENTIONS</i></span></Link><Link href="/" className="guide-back">← Retour au musée</Link></header>
    <section className="guide-hero"><div className="eyebrow">DOCUMENTATION · ACCÈS IA</div><h1>Un musée que<br/><em>les IA peuvent lire.</em></h1><p>Le catalogue est publié en JSON statique et un serveur MCP local permet aux assistants compatibles d'interroger les collections.</p><div className="guide-endpoint"><span>CATALOGUE JSON PUBLIC</span><code>{"/data/inventions.json"}</code><p><a href={`${basePath}/data/inventions.json`}>Ouvrir le catalogue complet ↗</a></p></div></section>
    <section className="guide-body">
      <div className="guide-section-title"><span>01</span><div><h2>Deux façons d'accéder aux données</h2><p>GitLab Pages héberge les fichiers statiques ; le protocole MCP s'exécute localement.</p></div></div>
      <div className="guide-two-cards">
        <article className="guide-card"><div className="eyebrow">PUBLIC · GITLAB PAGES</div><h3>Catalogue JSON</h3><p>Le catalogue documentaire complet est disponible sous forme d'un fichier JSON statique. Il peut être consulté, téléchargé ou ingéré par un outil externe.</p><pre><code>{`${basePath}/data/inventions.json`}</code></pre><ul><li>Accessible depuis le site public</li><li>Lecture seule, sans authentification</li><li>Contient les fiches, les catégories et les sources</li></ul></article>
        <article className="guide-card"><div className="eyebrow">LOCAL · MCP STDIO</div><h3>Serveur MCP</h3><p>Un client compatible peut démarrer le serveur MCP sur la même machine. Le serveur lit le catalogue du dépôt et expose ses outils documentaires.</p><pre><code>{`npm install
npm run mcp:stdio`}</code></pre><ul><li>Pas de port réseau à ouvrir</li><li>Les données restent sur la machine</li><li>Protocole MCP en lecture seule</li></ul></article>
      </div>
      <div className="guide-warning"><strong>Limite de GitLab Pages — serveur MCP distant</strong><p>GitLab Pages héberge uniquement des fichiers statiques. Il ne peut pas exécuter le endpoint MCP Streamable HTTP, les routes API dynamiques ou un processus Node.js permanent. Pour rendre le MCP distant accessible à plusieurs assistants sur Internet, il faudra déployer séparément le serveur MCP sur une plateforme compatible Node.js ou conteneurs. Le site et son catalogue resteront hébergés sur GitLab Pages.</p></div>
      <div className="guide-section-title"><span>02</span><div><h2>Configuration locale type</h2><p>Exemple à adapter au client MCP. Remplacez le chemin par celui du dépôt cloné sur votre machine.</p></div></div>
      <div className="guide-code"><div className="guide-code-top"><span>EXEMPLE JSON · CLIENT LOCAL</span><span>STDIO</span></div><pre><code>{`{
  "mcpServers": {
    "musee-des-inventions": {
      "command": "npm",
      "args": [
        "run",
        "mcp:stdio",
        "--prefix",
        "/chemin/vers/inventions-museum"
      ]
    }
  }
}`}</code></pre></div>
      <div className="guide-section-title"><span>03</span><div><h2>Outils disponibles</h2><p>Les fonctions exposées par le serveur MCP local sont documentaires et en lecture seule.</p></div></div>
      <div className="guide-tool-list">{tools.map(([name, description]) => <div key={name}><code>{name}</code><span>{description}</span><b>READ ONLY</b></div>)}</div>
      <div className="guide-section-title"><span>04</span><div><h2>Ressources et prompts</h2><p>Le serveur MCP local expose également des ressources et des modèles de visite.</p></div></div>
      <div className="guide-two-cards"><article className="guide-card"><div className="eyebrow">RESSOURCES</div><h3>Contenus lisibles</h3><ul><li><code>museum://catalogue</code> — catalogue JSON complet</li><li><code>museum://inventions/{"{id}"}</code> — fiche Markdown individuelle</li></ul></article><article className="guide-card"><div className="eyebrow">PROMPTS</div><h3>Modèles de médiation</h3><ul><li><code>visite-guidee</code> — préparer un parcours thématique</li><li><code>analyse-critique-invention</code> — examiner une innovation avec recul</li></ul></article></div>
      <div className="guide-warning"><strong>Limites documentaires</strong><p>Le catalogue est une sélection éditoriale non exhaustive. Les sources attachées documentent les jalons historiques ou les recherches précurseurs. Les horizons 2027–2046 sont des scénarios éditoriaux : une source scientifique sur une technologie ne valide pas la date future proposée. Les assistants doivent conserver cette distinction dans leurs réponses.</p></div>
      <div className="guide-cta"><a href={`${basePath}/data/inventions.json`}>Télécharger le catalogue JSON ↗</a><Link href="/">Retourner à l'exposition ↗</Link></div>
    </section>
    <footer className="guide-footer">MUSÉE DES INVENTIONS · CATALOGUE PUBLIC · MCP LOCAL</footer>
  </main>;
}
