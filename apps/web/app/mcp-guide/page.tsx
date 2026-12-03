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
  ["create_museum_tour", "Composition d'un parcours de visite."]
];

export default function McpGuidePage() {
  return <main className="guide-page">
    <header className="guide-header"><Link className="brand" href="/"><span className="brand-mark">M<span>·</span></span><span className="brand-text">MUSÉE<br/><i>DES INVENTIONS</i></span></Link><Link href="/" className="guide-back">← Retour au musée</Link></header>
    <section className="guide-hero"><div className="eyebrow">DOCUMENTATION · PROTOCOLE MCP</div><h1>Un musée que<br/><em>les IA peuvent lire.</em></h1><p>Le Musée des Inventions expose son catalogue aux assistants et agents compatibles Model Context Protocol (MCP), en lecture seule.</p><div className="guide-endpoint"><span>ENDPOINT HTTP DISTANT</span><code>{"https://votre-domaine.fr/mcp"}</code></div></section>
    <section className="guide-body">
      <div className="guide-section-title"><span>01</span><div><h2>Deux modes de connexion</h2><p>Choisissez le mode adapté à votre environnement IA.</p></div></div>
      <div className="guide-two-cards">
        <article className="guide-card"><div className="eyebrow">MODE HÉBERGÉ</div><h3>Streamable HTTP</h3><p>Pour les clients MCP qui se connectent à un serveur distant. Déployez le site, puis utilisez l'URL de votre endpoint.</p><pre><code>{`https://votre-domaine.fr/mcp`}</code></pre><ul><li>Accessible à distance</li><li>Une seule URL pour les clients compatibles</li><li>Jeton Bearer facultatif via MCP_API_TOKEN</li></ul></article>
        <article className="guide-card"><div className="eyebrow">MODE LOCAL</div><h3>STDIO</h3><p>Pour un client qui lance le serveur comme un processus local. Installez d'abord les dépendances dans le dossier du projet.</p><pre><code>{`npm install
npm run mcp:stdio`}</code></pre><ul><li>Les données restent sur la machine</li><li>Pas de port réseau à ouvrir</li><li>La sortie standard est réservée au protocole</li></ul></article>
      </div>
      <div className="guide-section-title"><span>02</span><div><h2>Configuration locale type</h2><p>Exemple à adapter à la configuration de votre client MCP. Remplacez le chemin par le dossier réel du projet.</p></div></div>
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
      <div className="guide-section-title"><span>03</span><div><h2>Outils disponibles</h2><p>Les fonctions exposées sont documentaires et en lecture seule.</p></div></div>
      <div className="guide-tool-list">{tools.map(([name, description]) => <div key={name}><code>{name}</code><span>{description}</span><b>READ ONLY</b></div>)}</div>
      <div className="guide-section-title"><span>04</span><div><h2>Ressources et prompts</h2><p>Les clients peuvent aussi lire directement des ressources et proposer des modèles de visite.</p></div></div>
      <div className="guide-two-cards"><article className="guide-card"><div className="eyebrow">RESSOURCES</div><h3>Contenus lisibles</h3><ul><li><code>museum://catalogue</code> — catalogue JSON complet</li><li><code>museum://inventions/{"{id}"}</code> — fiche Markdown individuelle</li></ul></article><article className="guide-card"><div className="eyebrow">PROMPTS</div><h3>Modèles de médiation</h3><ul><li><code>visite-guidee</code> — préparer un parcours thématique</li><li><code>analyse-critique-invention</code> — examiner une innovation avec recul</li></ul></article></div>
      <div className="guide-warning"><strong>Important — limites documentaires</strong><p>Le catalogue est une sélection éditoriale non exhaustive. Les sources attachées documentent les jalons historiques ou les recherches précurseurs. Les horizons 2027–2046 sont des scénarios éditoriaux : une source scientifique sur une technologie ne valide pas la date future proposée. Les assistants doivent conserver cette distinction dans leurs réponses.</p></div>
      <div className="guide-cta"><Link href="/api/inventions">Consulter l'API JSON ↗</Link><Link href="/">Retourner à l'exposition ↗</Link></div>
    </section>
    <footer className="guide-footer">MUSÉE DES INVENTIONS · MCP READ-ONLY · {new Date().getFullYear()}</footer>
  </main>;
}
