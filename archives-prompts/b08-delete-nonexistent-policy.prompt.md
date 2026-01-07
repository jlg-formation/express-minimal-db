-

# B08 — Définir et appliquer la politique « DELETE id inexistant »

## Role

Vous êtes un développeur senior TypeScript/Express. Vous savez prendre une décision d’API (statuts et erreurs) et l’appliquer de manière cohérente, en restant minimaliste et pédagogique.

## Objectif

Trancher la politique de réponse quand un client appelle une route `DELETE /.../:id` avec un identifiant inexistant, puis l’appliquer de façon cohérente dans l’API.

La tâche inclut :

- la décision « 204 silencieux » vs « 404 »
- l’alignement du backend (et, si nécessaire, des documents de référence)
- la vérification de la cohérence avec la spécification des erreurs JSON

## Format de sortie

Produire :

1. Une mise à jour de la documentation des statuts : `docs/http-statuses.md`
   - expliciter la politique retenue pour `DELETE /api/articles/:id` lorsque l’ID est inexistant
2. Si la politique choisie implique un corps d’erreur : s’assurer de la cohérence avec `docs/errors.md`
3. Les modifications de code minimales pour appliquer la politique
   - a minima dans `src/middlewares/RAMResource.ts` (route `DELETE /:id`)
   - éventuellement dans le frontend si un comportement doit être ajusté (sans ajouter de nouvelles fonctionnalités)

## Contraintes

- Ne pas ajouter de nouvelles routes.
- Ne pas ajouter de dépendances externes.
- Conserver une approche minimaliste : modification ciblée, pas de refonte générale.
- Conserver le format d’erreur défini dans `docs/errors.md`.
- Ne pas cocher `TODO.md`.
- Français académique (voir `AGENTS.md`).

## Contexte technique

### Comportement actuel

- La suppression des articles est implémentée par `src/middlewares/RAMResource.ts`.
- À ce jour, `DELETE /api/articles/:id` renvoie `204` **même si l’ID n’existe pas** (suppression silencieuse via filtrage du tableau).
- La documentation `docs/http-statuses.md` mentionne explicitement que ce choix est « à traiter dans B08 ».

### Spécification d’erreur

Le format d’erreur JSON est documenté dans `docs/errors.md`.

- Pour `404`, le code d’erreur attendu est `NOT_FOUND`.

### Frontend

Le frontend appelle la suppression via `deleteNoContent(...)` dans `public/app.js`.

- En cas d’erreur HTTP, il tente de lire `{ error: "CODE" }`.
- Une politique `404` peut donc être exposée au frontend sans modifier le mécanisme de parsing, mais il peut être nécessaire d’ajuster les messages UI (sans ajouter de nouveaux écrans ni de nouveaux flux).

## Décision à prendre

Choisir l’une des politiques suivantes et la justifier brièvement (dans la doc) :

### Option A — `204` silencieux si l’ID est inexistant

- Avantage : idempotence simple côté client.
- Inconvénient : le client ne peut pas distinguer « supprimé » vs « n’existait pas ».
- Implication : conserver l’implémentation actuelle, mais rendre ce choix explicite et cohérent dans la documentation.

### Option B — `404` si l’ID est inexistant

- Avantage : sémantique plus explicite.
- Inconvénient : gestion d’erreur potentiellement plus fréquente côté client.
- Implication : modifier `RAMResource` pour détecter l’absence (ex: vérifier si un élément a été retiré) et répondre `404` avec un corps JSON conforme : `{ "error": "NOT_FOUND" }`.

## Fichiers concernés

- `src/middlewares/RAMResource.ts` (logique `DELETE /:id`)
- `docs/http-statuses.md` (référence des statuts)
- `docs/errors.md` (référence des erreurs)
- `public/app.js` (gestion des erreurs lors d’un `DELETE`, si ajustement minimal requis)

## Critères de validation

- [ ] La politique « DELETE id inexistant » est explicitement documentée dans `docs/http-statuses.md`.
- [ ] Le code backend applique strictement la politique retenue sur `DELETE /api/articles/:id`.
- [ ] Si la politique choisie est `404`, la réponse respecte `docs/errors.md` : `{ "error": "NOT_FOUND" }`.
- [ ] Aucun ajout de route ni de dépendance.
- [ ] Le frontend continue de fonctionner : en cas de `404`, l’erreur est correctement interprétable (champ `error` lisible) et le flux utilisateur reste pragmatique.
- [ ] `npm run typecheck` passe.
