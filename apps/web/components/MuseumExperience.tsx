"use client";

import { useEffect, useMemo, useState } from "react";
import { compareInventions, futureInventions, historicalInventions, inventions, type Category, type Invention } from "@museum/catalog";
import InventionImage from "./InventionImage";

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function statusLabel(status: Invention["status"]) {
  return ({ "adoptée": "Adoptée", "en déploiement": "En déploiement", recherche: "Recherche", hypothèse: "Hypothèse" } as Record<string, string>)[status] || status;
}

function InventionCard({ item, index, onOpen, isCompared, onCompare, isFavorite, onFavorite }: {
  item: Invention; index: number; onOpen: (item: Invention) => void; isCompared: boolean; onCompare: (item: Invention) => void; isFavorite: boolean; onFavorite: (item: Invention) => void;
}) {
  const future = item.type === "projection";
  return (
    <article className={`invention-card ${future ? "future-card" : ""}`}>
      <div className="card-art">
        <InventionImage item={item} variant="card" />
        <div className="art-grid" />
        <span className="art-index">{String(index + 1).padStart(2, "0")} / {String(inventions.length).padStart(2, "0")}</span>
        <span className="art-symbol">{item.icon}</span>
        <span className="art-year">{item.year}{item.endYear ? ` — ${item.endYear}` : ""}</span>
        <span className="art-glow" />
      </div>
      <div className="card-body">
        <div className="card-meta"><span>{item.category}</span><span className={`status-dot ${future ? "status-future" : ""}`} /> <span>{statusLabel(item.status)}</span></div>
        <h3><button className="card-title" onClick={() => onOpen(item)}>{item.name}</button></h3>
        <p>{item.summary}</p>
        <div className="card-bottom">
          <button className="text-link" onClick={() => onOpen(item)}>Explorer la pièce <span aria-hidden="true">↗</span></button>
          <div className="card-actions"><button className={`favorite-toggle ${isFavorite ? "selected" : ""}`} onClick={(event) => { event.stopPropagation(); onFavorite(item); }} aria-label={`${isFavorite ? "Retirer des" : "Ajouter aux"} favoris : ${item.name}`} title="Ajouter aux favoris">{isFavorite ? "★" : "☆"}</button><button className={`compare-toggle ${isCompared ? "selected" : ""}`} onClick={(event) => { event.stopPropagation(); onCompare(item); }} aria-label={`${isCompared ? "Retirer" : "Ajouter"} ${item.name} au comparateur`} title="Ajouter au comparateur">{isCompared ? "✓" : "+"}</button></div>
        </div>
      </div>
    </article>
  );
}

function DetailDialog({ item, onClose }: { item: Invention; onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="detail-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        <div className="detail-cover">
          <InventionImage item={item} variant="detail" />
          <div className="art-grid" />
          <div className="detail-cover-top"><span>COLLECTION PERMANENTE · {item.category.toUpperCase()}</span><span>{item.dateLabel}</span></div>
          <div className="detail-emblem">{item.icon}</div>
          <div className="detail-cover-title"><div className="eyebrow">{item.type === "projection" ? "LABORATOIRE DU FUTUR" : "ARCHIVES DE L'INNOVATION"}</div><h2 id="detail-title">{item.name}</h2><p>{item.summary}</p></div>
        </div>
        <div className="detail-content">
          <div className="detail-tags"><span className="pill">{item.category}</span><span className="pill">{statusLabel(item.status)}</span><span className="pill">{item.maturity}</span>{item.confidence && <span className="pill">{item.confidence}</span>}</div>
          <div className="detail-grid">
            <section><div className="eyebrow">01 · CONTEXTE</div><h3>Pourquoi cette innovation compte</h3><p>{item.context}</p></section>
            <section><div className="eyebrow">02 · FONCTIONNEMENT</div><h3>Comment ça marche</h3><p>{item.principle}</p></section>
            <section><div className="eyebrow">03 · APPLICATIONS</div><h3>Ce que cela rend possible</h3><ul>{item.applications.map((a) => <li key={a}>{a}</li>)}</ul></section>
            <section><div className="eyebrow">04 · LIMITES</div><h3>Les défis à relever</h3><ul>{item.limitations.map((a) => <li key={a}>{a}</li>)}</ul></section>
            <section className="detail-outlook"><div className="eyebrow">05 · PERSPECTIVES</div><h3>Et maintenant ?</h3><p>{item.outlook}</p></section>
          </div>
          <div className="sources-block"><div className="eyebrow">SOURCES ET POUR ALLER PLUS LOIN</div>{item.sources.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}><span><strong>{source.label}</strong><small>{source.organization} · {source.kind}</small></span><span aria-hidden="true">↗</span></a>)}</div>
          {item.type === "projection" && <p className="projection-note">Cette fiche décrit un scénario prospectif. L'horizon indiqué est une hypothèse de travail, pas une date annoncée ni une prédiction certaine.</p>}
        </div>
      </section>
    </div>
  );
}

export default function MuseumExperience() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "Toutes">("Toutes");
  const [collection, setCollection] = useState<"all" | "history" | "future" | "favorites">("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Invention | null>(null);
  const [compared, setCompared] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [timelineYear, setTimelineYear] = useState(2026);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [tour, setTour] = useState<string | null>(null);

  useEffect(() => {
    try { setFavorites(JSON.parse(window.localStorage.getItem("museum-favorites") || "[]")); } catch { setFavorites([]); }
    setFavoritesLoaded(true);
  }, []);
  useEffect(() => {
    if (favoritesLoaded) window.localStorage.setItem("museum-favorites", JSON.stringify(favorites));
  }, [favorites, favoritesLoaded]);

  const filtered = useMemo(() => inventions.filter((item) => {
    if (collection === "history" && item.type === "projection") return false;
    if (collection === "future" && item.type !== "projection") return false;
    if (collection === "favorites" && !favorites.includes(item.id)) return false;
    if (category !== "Toutes" && item.category !== category) return false;
    if (query.trim()) {
      const haystack = [item.name, item.summary, item.context, item.category, item.tags.join(" "), item.applications.join(" ")].join(" ").toLocaleLowerCase("fr");
      const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
      if (!normalize(haystack).includes(normalize(query))) return false;
    }
    return true;
  }), [category, collection, favorites, query]);

  const decadeStart = 2006 + Math.floor((timelineYear - 2006) / 10) * 10;
  const decadeEnd = Math.min(decadeStart + 9, 2046);
  const timelineItems = useMemo(() => inventions.filter((item) => item.year <= decadeEnd && (item.endYear ?? item.year) >= decadeStart).sort((a, b) => a.year - b.year), [decadeStart, decadeEnd]);
  const comparedItems = compareInventions(compared);

  function toggleCompare(item: Invention) {
    setCompared((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : current.length < 3 ? [...current, item.id] : current);
  }

  function toggleFavorite(item: Invention) {
    setFavorites((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]);
  }

  function startTour(categoryName: string) {
    setTour(categoryName);
    setCategory(categoryName as Category);
    setCollection("all");
    scrollTo("collection");
  }

  const quickCategories = [
    { name: "Numérique & IA", count: inventions.filter((i) => i.category === "Numérique & IA").length, icon: "⌘", description: "Machines, données et intelligence" },
    { name: "Santé & biologie", count: inventions.filter((i) => i.category === "Santé & biologie").length, icon: "✳", description: "Réparer, comprendre, soigner" },
    { name: "Énergie & climat", count: inventions.filter((i) => i.category === "Énergie & climat").length, icon: "◉", description: "Transformer notre énergie" },
    { name: "Espace & mobilité", count: inventions.filter((i) => i.category === "Espace & mobilité").length, icon: "↗", description: "Explorer et se déplacer" },
    { name: "Sciences & matériaux", count: inventions.filter((i) => i.category === "Sciences & matériaux").length, icon: "◇", description: "Les outils de découverte" }
  ];

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Musée des Inventions, accueil"><span className="brand-mark">M<span>·</span></span><span className="brand-text">MUSÉE<br /><i>DES INVENTIONS</i></span></a>
        <nav className="desktop-nav" aria-label="Navigation principale"><a href="#collection">La collection</a><a href="#timeline">Chronologie</a><a href="#future">2046</a><a href="#ai-access">Accès IA</a></nav>
        <button className="header-cta" onClick={() => scrollTo("collection")}>Entrer dans le musée <span>↗</span></button>
      </header>

      <section className="hero section-shell" id="top">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="live-dot" /> UNE EXPOSITION SUR QUARANTE ANNÉES DE FUTUR</div>
          <h1>Le futur<br />a une <em>histoire.</em></h1>
          <p className="hero-lede">Des inventions qui ont changé notre monde aux idées qui pourraient le transformer demain. Explorez la grande collection de l'innovation, de 2006 à 2046.</p>
          <div className="hero-actions"><button className="button-primary" onClick={() => scrollTo("collection")}>Explorer le musée <span>↗</span></button><button className="button-quiet" onClick={() => scrollTo("timeline")}>Parcourir la chronologie <span>↓</span></button></div>
          <div className="hero-footnote"><span>01 / 05</span><span>UNE COLLECTION EN MOUVEMENT</span><span>2006 — 2046</span></div>
        </div>
        <div className="hero-visual" aria-label="Installation abstraite évoquant une invention exposée dans une galerie">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-orbit orbit-three" />
          <div className="hero-core"><div className="core-ring"><span>∞</span></div><div className="core-caption">THE NEXT<br />CHAPTER</div></div>
          <div className="hero-float float-a"><span className="float-icon">✳</span><span><small>2017</small><strong>TRANSFORMER</strong></span></div>
          <div className="hero-float float-b"><span className="float-icon">🧬</span><span><small>2012</small><strong>CRISPR-CAS9</strong></span></div>
          <div className="hero-float float-c"><span className="float-icon">☀</span><span><small>2046 ?</small><strong>FUSION</strong></span></div>
          <div className="visual-caption">FIG. 001 — L'INNOVATION COMME CONTINUUM</div>
        </div>
        <div className="hero-stats"><div><strong>{inventions.length}</strong><span>PIÈCES AU CATALOGUE</span></div><div><strong>20<span>+</span></strong><span>ANNÉES DOCUMENTÉES</span></div><div><strong>2046</strong><span>HORIZON PROSPECTIF</span></div><div><strong>JSON</strong><span>DONNÉES OUVERTES</span></div></div>
      </section>

      <section className="intro-band"><div className="section-shell intro-inner"><span className="eyebrow">LE MUSÉE, EN QUELQUES MOTS</span><p>Une invention n'arrive jamais seule. Elle est le point de rencontre entre une idée, une époque, des découvertes et des personnes qui osent essayer.</p><span className="intro-aside">HISTOIRE · SCIENCE · IMAGINATION</span></div></section>

      <section className="section-shell collection-section" id="collection">
        <div className="section-heading"><div><div className="eyebrow">02 / LES GALERIES</div><h2>Explorez la <em>collection.</em></h2></div><p>Parcourez les innovations par domaine, recherchez un sujet précis ou ouvrez une pièce pour découvrir son histoire, son fonctionnement et ses limites.</p></div>
        <div className="category-grid">{quickCategories.map((cat) => <button key={cat.name} className={`category-tile ${category === cat.name ? "active" : ""}`} onClick={() => { setCategory(category === cat.name ? "Toutes" : cat.name as Category); setTour(null); }}><span className="category-symbol">{cat.icon}</span><span className="category-name">{cat.name}</span><span className="category-description">{cat.description}</span><span className="category-count">{String(cat.count).padStart(2, "0")} PIÈCES</span></button>)}</div>
        <div className="collection-toolbar">
          <div className="collection-switch" role="group" aria-label="Type de collection"><button className={collection === "all" ? "active" : ""} onClick={() => setCollection("all")}>Tout voir <span>{inventions.length}</span></button><button className={collection === "history" ? "active" : ""} onClick={() => setCollection("history")}>2006–2026 <span>{historicalInventions.length}</span></button><button className={collection === "future" ? "active" : ""} onClick={() => setCollection("future")}>Futur 2027–2046 <span>{futureInventions.length}</span></button><button className={collection === "favorites" ? "active" : ""} onClick={() => setCollection("favorites")}>Favoris <span>{favorites.length}</span></button></div>
          <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une invention…" aria-label="Rechercher une invention" /><kbd>↵</kbd></label>
        </div>
        <div className="filter-line"><span>{filtered.length} RÉSULTAT{filtered.length > 1 ? "S" : ""}</span><span>{category === "Toutes" ? "TOUTES LES GALERIES" : category.toUpperCase()}</span><button onClick={() => { setCategory("Toutes"); setCollection("all"); setQuery(""); setTour(null); }}>Réinitialiser les filtres ↺</button></div>
        {tour && <div className="tour-banner"><span>VISITE GUIDÉE · {tour.toUpperCase()}</span><p>Parcours thématique sélectionné. Ouvrez les pièces dans l'ordre qui vous intéresse, puis comparez-en jusqu'à trois.</p><button onClick={() => setTour(null)}>Quitter le parcours ×</button></div>}
        <div className="invention-grid">{filtered.map((item, index) => <InventionCard key={item.id} item={item} index={index} onOpen={setSelectedItem} isCompared={compared.includes(item.id)} onCompare={toggleCompare} isFavorite={favorites.includes(item.id)} onFavorite={toggleFavorite} />)}</div>
        {filtered.length === 0 && <div className="empty-state"><span>⌕</span><h3>Aucune pièce trouvée</h3><p>Essayez un autre mot-clé ou réinitialisez les filtres.</p></div>}
      </section>

      <section className="timeline-section" id="timeline"><div className="section-shell"><div className="section-heading timeline-heading"><div><div className="eyebrow">03 / LE TEMPS COMME FIL CONDUCTEUR</div><h2>Quarante ans<br />en un <em>regard.</em></h2></div><p>Déplacez le curseur pour traverser les décennies. Les événements affichés correspondent à la période sélectionnée ; les dates prospectives restent des horizons hypothétiques.</p></div>
        <div className="time-control"><div className="time-control-label"><span>VOYAGE TEMPOREL</span><strong>{decadeStart} — {decadeEnd}</strong></div><input type="range" min="2006" max="2046" step="1" value={timelineYear} onChange={(event) => setTimelineYear(Number(event.target.value))} aria-label="Choisir une année sur la frise chronologique"/><div className="time-ticks"><span>2006</span><span>2016</span><span>2026</span><span>2036</span><span>2046</span></div></div>
        <div className="timeline-list">{timelineItems.length ? timelineItems.map((item) => <button className="timeline-entry" key={item.id} onClick={() => setSelectedItem(item)}><span className="timeline-year">{item.year}</span><span className="timeline-point"/><span className="timeline-entry-main"><strong>{item.name}</strong><small>{item.category} · {item.dateLabel}</small></span><span className="timeline-entry-arrow">↗</span></button>) : <div className="timeline-empty">Aucune pièce cataloguée pour cette décennie. Le futur n'est pas encore écrit.</div>}</div>
        <div className="timeline-bottom-note"><span>UNE CHRONOLOGIE NON EXHAUSTIVE</span><span>Les années désignent un jalon documenté, pas nécessairement la première invention historique d'une famille technologique.</span></div>
      </div></section>

      <section className="future-section" id="future"><div className="section-shell future-shell"><div className="future-topline"><div className="eyebrow">04 / LE LABORATOIRE DU FUTUR</div><span className="speculative-label">PROSPECTIVE · NON PRÉDICTIVE</span></div><div className="future-title-row"><h2>Et si demain<br />commençait <em>ici ?</em></h2><p>Une collection d'hypothèses informées par la recherche actuelle. Chaque horizon ouvre des possibles, mais aucun ne constitue une promesse scientifique ou industrielle.</p></div>
        <div className="future-horizon"><div><small>HORIZON I</small><strong>2027—2032</strong><span>Prochaines maturations</span></div><div><small>HORIZON II</small><strong>2033—2040</strong><span>Transformations possibles</span></div><div><small>HORIZON III</small><strong>2041—2046</strong><span>Scénarios ambitieux</span></div></div>
        <div className="future-card-grid">{futureInventions.map((item, index) => <InventionCard key={item.id} item={item} index={index + historicalInventions.length} onOpen={setSelectedItem} isCompared={compared.includes(item.id)} onCompare={toggleCompare} isFavorite={favorites.includes(item.id)} onFavorite={toggleFavorite} />)}</div>
        <p className="future-disclaimer">Méthode : les sources associées aux scénarios documentent des recherches ou des technologies précurseurs. Elles ne valident pas les dates proposées. Les horizons sont des choix éditoriaux du musée.</p>
      </div></section>

      <section className="guided-section section-shell"><div className="guided-copy"><div className="eyebrow">05 / VISITES GUIDÉES</div><h2>Suivez le fil<br />de votre <em>curiosité.</em></h2><p>Des parcours courts pour découvrir les grandes idées qui relient les pièces du musée. Choisissez un thème : la collection se filtre automatiquement.</p><button className="button-outline" onClick={() => { setCategory("Toutes"); setCollection("all"); setQuery(""); scrollTo("collection"); }}>Voir toute la collection ↗</button></div><div className="tour-list">{[{t:"La machine qui apprend",d:"Du deep learning aux agents autonomes",c:"Numérique & IA",n:"06 PIÈCES"},{t:"Réécrire le vivant",d:"De l'édition génétique à la médecine personnalisée",c:"Santé & biologie",n:"07 PIÈCES"},{t:"Une énergie autrement",d:"Du stockage aux scénarios de fusion",c:"Énergie & climat",n:"05 PIÈCES"},{t:"Quitter la Terre",d:"Des lanceurs réutilisables à l'industrie lunaire",c:"Espace & mobilité",n:"05 PIÈCES"}].map((item,index)=><button key={item.t} className="tour-row" onClick={() => startTour(item.c)}><span className="tour-number">0{index+1}</span><span className="tour-main"><strong>{item.t}</strong><small>{item.d}</small></span><span className="tour-count">{item.n}</span><span className="tour-arrow">↗</span></button>)}</div></section>

      <section className="quiz-section"><div className="section-shell quiz-inner"><div><div className="eyebrow">LE PETIT TEST DU MUSÉE</div><h2>Une question.<br /><em>Un déclic.</em></h2><p>Testez ce que vous avez retenu de la visite.</p></div><div className="quiz-card"><div className="quiz-progress"><span>QUESTION 01 / 01</span><span>SCIENCE & INNOVATION</span></div><h3>Quelle avancée a rendu possible l'entraînement parallèle de nombreux grands modèles de langage modernes ?</h3><div className="quiz-options">{[{v:"a",t:"Les réseaux 5G"},{v:"b",t:"L'architecture Transformer"},{v:"c",t:"La blockchain"}].map((option) => <button key={option.v} className={`quiz-option ${quizAnswer === option.v ? (option.v === "b" ? "correct" : "incorrect") : ""}`} onClick={() => setQuizAnswer(option.v)}><span>{option.v.toUpperCase()}</span>{option.t}{quizAnswer === option.v && <b>{option.v === "b" ? "✓" : "×"}</b>}</button>)}</div>{quizAnswer && <p className={`quiz-feedback ${quizAnswer === "b" ? "good" : "bad"}`}>{quizAnswer === "b" ? "Exact. L'attention permet de traiter les relations entre éléments de séquence sans dépendre d'un traitement récurrent strict." : "Pas tout à fait. Regardez la salle consacrée à l'architecture Transformer, présentée en 2017."}</p>}</div></div></section>

      <section className="ai-section" id="ai-access"><div className="section-shell ai-shell"><div className="ai-heading"><div className="eyebrow">06 / UN MUSÉE OUVERT AUX MACHINES</div><h2>Lisible par<br />les <em>intelligences.</em></h2><p>Chaque pièce est accompagnée d'un visuel documentaire recherché dans Wikimedia Commons, avec attribution et licence lorsqu'elles sont disponibles. Le même catalogue JSON alimente le site et le serveur MCP distant hébergé séparément, ainsi que le serveur local STDIO.</p></div><div className="ai-diagram"><div className="ai-node ai-node-web"><span>01</span><strong>LE MUSÉE</strong><small>Site · JSON statique</small></div><div className="ai-connector"><span>CATALOGUE JSON</span><i /></div><div className="ai-node ai-node-mcp"><span>02</span><strong>SERVEUR MCP</strong><small>Streamable HTTP distant · STDIO local</small></div><div className="ai-connector"><span>CONNEXION MCP DISTANTE + LOCALE</span><i /></div><div className="ai-clients"><div><b>✳</b><span>ASSISTANTS IA</span></div><div><b>⌘</b><span>AGENTS</span></div><div><b>◈</b><span>OUTILS MCP</span></div></div></div>
        <div className="mcp-info"><div><span className="mcp-label">CATALOGUE OUVERT</span><code>data/inventions.json</code></div><div><span className="mcp-label">MCP DISTANT</span><code>Cloudflare Workers · /mcp</code></div><div><span className="mcp-label">MCP LOCAL</span><code>npm run mcp:stdio</code></div><div><span className="mcp-label">DOCUMENTATION</span><a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/mcp-guide/`}>Guide de connexion MCP ↗</a></div></div><div className="mcp-tools"><span>OUTILS EXPOSÉS</span><div>{["rechercher_inventions", "consulter_invention", "comparer_inventions", "explorer_chronologie", "composer_visite_guidee", "proposer_invention_a_moderer · admin"].map((tool) => <code key={tool}>{tool}</code>)}</div></div></div></section>

      <footer className="site-footer"><div className="section-shell footer-top"><a className="brand footer-brand" href="#top"><span className="brand-mark">M<span>·</span></span><span className="brand-text">MUSÉE<br /><i>DES INVENTIONS</i></span></a><p>Regarder le passé.<br />Comprendre le présent.<br /><em>Imaginer la suite.</em></p><div className="footer-links"><a href="#collection">La collection</a><a href="#timeline">Chronologie</a><a href="#future">Laboratoire du futur</a><a href="#ai-access">MCP & accès IA</a><a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/data/inventions.json`} target="_blank" rel="noreferrer">Catalogue JSON ↗</a></div></div><div className="section-shell footer-bottom"><span>© 2026 · MUSÉE DES INVENTIONS</span><span>UN CATALOGUE ÉVOLUTIF · FRANÇAIS</span><span>LES FAITS SONT SOURCÉS, LE FUTUR EST UNE HYPOTHÈSE.</span></div></footer>

      {selectedItem && <DetailDialog item={selectedItem} onClose={() => setSelectedItem(null)} />}
      {compared.length > 0 && <div className="compare-dock"><div><strong>{compared.length} / 3</strong><span>pièces sélectionnées</span></div><div className="compare-dock-names">{comparedItems.map((item) => <span key={item.id}>{item.name}</span>)}</div><button onClick={() => setCompareOpen(true)}>Comparer ↗</button><button className="dock-clear" onClick={() => { setCompared([]); setCompareOpen(false); }} aria-label="Vider la sélection">×</button></div>}
      {compareOpen && <div className="modal-backdrop compare-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCompareOpen(false); }}><section className="compare-dialog" role="dialog" aria-modal="true" aria-label="Comparaison des inventions"><button className="modal-close" onClick={() => setCompareOpen(false)}>×</button><div className="eyebrow">TABLEAU COMPARATIF</div><h2>Mettre les pièces<br /><em>en perspective.</em></h2><div className="compare-table-wrap"><table><thead><tr><th>Critère</th>{comparedItems.map((item) => <th key={item.id}>{item.name}</th>)}</tr></thead><tbody>{[{label:"Période",key:"dateLabel"},{label:"Domaine",key:"category"},{label:"Maturité",key:"maturity"},{label:"Statut",key:"status"},{label:"Principe",key:"principle"},{label:"Applications",key:"applications"},{label:"Limites",key:"limitations"}].map((row) => <tr key={row.key}><th>{row.label}</th>{comparedItems.map((item) => <td key={item.id}>{Array.isArray(item[row.key as keyof typeof item]) ? (item[row.key as "applications" | "limitations"] as string[]).join(" · ") : String(item[row.key as keyof typeof item] ?? "—")}</td>)}</tr>)}</tbody></table></div></section></div>}
    </main>
  );
}
