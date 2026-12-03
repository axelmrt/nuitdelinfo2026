# Mise à jour — visuels pour les 33 inventions

Cette mise à jour ajoute un système de visuels aux fiches du musée.

## Ce qui change

- `packages/catalog/src/index.ts` : chaque invention possède `imageSearchTerms`, une requête de recherche dédiée.
- `apps/web/components/InventionImage.tsx` : composant client qui recherche une image sur Wikimedia Commons au moment où la fiche approche de l'écran.
- `apps/web/components/MuseumExperience.tsx` : affichage de l'image sur les cartes et dans la fiche détaillée.
- `apps/web/app/globals.css` : mise en forme de l'image, du placeholder et des crédits.
- `scripts/validate-catalog.ts` : vérifie que chaque invention possède une requête de recherche.
- `apps/mcp-worker/src/index.ts` : valide également le champ du catalogue utilisé par le site.

## Sources et licences

Les images ne sont pas copiées dans le dépôt. Le navigateur interroge l'API MediaWiki de Wikimedia Commons, puis charge la miniature directement depuis Wikimedia. Un lien vers la page du fichier, l'auteur et la licence sont affichés quand les métadonnées sont disponibles. Il faut vérifier la pertinence et les conditions propres à chaque fichier avant toute réutilisation hors du musée.

Le chargement est différé jusqu'à ce qu'une carte soit proche de l'écran et limité à deux recherches simultanées. Si aucun résultat n'est trouvé, une carte de secours propose d'ouvrir la recherche Commons pour le sujet.

Pour les projections 2027–2046, les résultats sont des images de technologies précurseurs ou des concepts. Ils ne constituent pas des photographies d'inventions futures réelles.

## Déployer

Depuis la racine du dépôt :

```bash
git add packages/catalog/src/index.ts \
  apps/web/components/InventionImage.tsx \
  apps/web/components/MuseumExperience.tsx \
  apps/web/app/globals.css \
  apps/mcp-worker/src/index.ts \
  scripts/validate-catalog.ts \
  README.md PHOTO-UPDATE.md

git commit -m "Add attributed invention images"
git push origin main
```

Le pipeline Pages actuel régénère `data/inventions.json` avec les requêtes d'images. Aucune variable CI supplémentaire n'est nécessaire pour cette fonctionnalité.
