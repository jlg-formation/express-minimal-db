# F08 — Créer un article + supprimer des articles sélectionnés (si connecté)

## Role

Tu es un développeur frontend senior (vanilla JS + Tailwind via CDN) spécialisé dans les UIs minimalistes et pédagogiques. Tu sais intégrer une API Express authentifiée via cookie de session `httpOnly`, sans framework, en gardant un code simple et lisible.

## Objectif

Quand l’utilisateur est **authentifié** :

1. Permettre la **création d’un article** via l’API.
2. Permettre la **suppression de plusieurs articles sélectionnés** (multi-sélection) via l’API.

Quand l’utilisateur est **non authentifié** :

- Ne pas afficher le formulaire de création ni les actions de suppression.
- Afficher uniquement le message existant demandant de se connecter.

Le but est d’étendre la section “Articles” introduite par F07 sans ajouter de complexité inutile.

## Format de sortie

Modifier uniquement le frontend statique :

- `public/index.html`
- `public/app.js`

Aucun nouveau fichier, aucune librairie, aucun framework.

## Contraintes

- Rester **sur une page unique**.
- Rester **minimal** : pas de modal, pas de pagination, pas de filtre, pas de recherche, pas de “bulk edit”.
- Tailwind est chargé via CDN : réutiliser les classes/tons déjà présents (palette `slate`, bordures, etc.) et ne pas inventer un nouveau design system.
- Ne pas implémenter d’autres tâches du `TODO.md` : uniquement création + suppression d’articles sélectionnés.
- Ne pas modifier le backend (sauf incompatibilité bloquante clairement identifiée — dans ce cas proposer le plus petit correctif possible et le justifier).
- Tous les appels API doivent inclure `credentials: "include"` (directement ou via helpers existants).

## Contexte technique

### UI existante

- Une section “Articles” existe déjà dans `public/index.html` :
  - `#articlesMessage`
  - `#articlesList`
- Le state UI existe déjà dans `public/app.js` :
  - `state.isAuthenticated` (boolean)
  - `state.activeTab` (`"login" | "register" | "logout"`)
  - `state.articles` (`Article[] | null`)
- Il existe déjà (ou doit exister) une fonction de chargement : `refreshArticles()` qui fait `GET /api/articles` et met à jour `state.articles`.

### Endpoints “articles” (backend)

Dans l’API, la ressource est montée sur `/api/articles` et est protégée par `requireAuth()`.

- `GET /api/articles` → `200` + JSON `Article[]` (si connecté), sinon `401` + `{ "error": "UNAUTHENTICATED" }`
- `POST /api/articles` → `200` + JSON `Article` (créé) (si connecté), sinon `401`
- `DELETE /api/articles/:id` → `204` (si connecté), sinon `401`

### Modèle et validation

Type `Article` :

- `id: string`
- `name: string`
- `price: number` (>= 0)
- `qty: number` (entier >= 0)

Le backend valide la création :

- `name` non vide
- `price` nombre fini >= 0
- `qty` entier >= 0

### Cookies / fetch

- Cookie `sid` est `httpOnly` : le frontend ne peut pas lire le cookie.
- Les requêtes doivent envoyer le cookie via `fetch(..., { credentials: "include" })`.

## Étapes recommandées

1. Étendre la section “Articles” dans `public/index.html` (dans le même bloc existant) avec :

   - Un petit formulaire “Créer un article” (visible uniquement si connecté) contenant :
     - `name` (text)
     - `price` (number)
     - `qty` (number)
     - un bouton “Créer”
   - Une action “Supprimer la sélection” (visible uniquement si connecté) + un compteur optionnel (ex: “(2 sélectionnés)”) si c’est très simple.
   - Garder le DOM minimal : un `<form>` et un `<button>` de suppression suffisent.

2. Adapter le rendu de la liste dans `public/app.js` :

   - Chaque ligne d’article doit avoir un checkbox (ou un bouton de sélection très simple), afin de sélectionner plusieurs éléments.
   - Stocker la sélection côté JS (par ex. `state.selectedArticleIds: Set<string>` ou `string[]`).
   - Le rendu doit refléter la sélection (checkbox cochée).

3. Implémenter la création :

   - Sur submit du formulaire, envoyer `POST /api/articles` avec `{ name, price, qty }`.
   - En cas de succès :
     - afficher un statut minimal via `setStatus(...)` (facultatif mais utile),
     - rafraîchir la liste (`refreshArticles()`),
     - réinitialiser le formulaire,
     - vider la sélection si nécessaire.
   - En cas de `401/403` : repasser l’UI en mode non connecté (`isAuthenticated=false`, masquer la zone) et afficher le message.

4. Implémenter la suppression de sélection :

   - Le bouton “Supprimer la sélection” doit :
     - ne rien faire si la sélection est vide (ou afficher un message simple),
     - appeler `DELETE /api/articles/:id` pour chaque id sélectionné (en série, ou en parallèle si c’est simple et lisible),
     - après suppression : rafraîchir la liste (`refreshArticles()`),
     - vider la sélection.
   - Le handler doit être robuste au `204` sans body.

5. Gestion minimale des erreurs (sans faire F04) :

   - Utiliser le mécanisme déjà en place (`setStatus(...)`, `getErrorStatus(...)`, etc.).
   - Ne pas introduire une nouvelle stratégie de notifications.

## Critères de validation

- [ ] Déconnecté : la page n’affiche ni formulaire de création, ni checkboxes, ni bouton de suppression ; elle affiche uniquement le message demandant de se connecter.
- [ ] Connecté : la page affiche le formulaire “Créer un article”, la liste, et la possibilité de sélectionner plusieurs articles.
- [ ] La création appelle `POST /api/articles` avec `credentials: "include"` et met à jour la liste après succès.
- [ ] La suppression appelle `DELETE /api/articles/:id` pour tous les IDs sélectionnés, puis met à jour la liste et vide la sélection.
- [ ] En cas de session expirée (401/403) pendant création/suppression : l’UI revient en mode non connecté.
- [ ] Le code reste minimal et pédagogique (pas de refactor massif, pas de nouvelle archi).

## Cas limites (à gérer simplement)

- Sélection vide au moment de supprimer : ne rien faire ou afficher “Aucun article sélectionné.”
- API renvoie `400 VALIDATION_ERROR` (payload invalide) : afficher un message lisible (ex: concaténer `details`).
- Réponse inattendue : afficher un message via `setStatus(...)` sans implémenter une gestion avancée.
