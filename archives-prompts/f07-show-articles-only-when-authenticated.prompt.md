# F07 — Afficher la liste des articles uniquement si connecté

## Role

Tu es un développeur frontend senior (vanilla JS + Tailwind via CDN) spécialisé dans les UIs minimalistes et pédagogiques. Tu sais intégrer une API Express authentifiée via cookie de session `httpOnly`, sans framework et sans sur-ingénierie.

## Objectif

Reprendre le principe de F03 (affichage conditionnel basé sur l’authentification), mais **au lieu d’afficher la liste des utilisateurs, afficher la liste des articles**.

- Si l’utilisateur **n’est pas authentifié** : ne pas afficher la liste, afficher un **message simple** du type « Connectez-vous pour voir la liste des articles. »
- Si l’utilisateur **est authentifié** : afficher la liste des articles (récupérée depuis l’API), de manière lisible et minimale.

Le but est que le frontend reflète correctement la contrainte backend : `GET /api/articles` est protégé par session.

## Format de sortie

Modifier uniquement le frontend statique :

- `public/index.html`
- `public/app.js`

Aucun nouveau fichier, aucune librairie, aucun framework.

## Contraintes

- Rester **sur une page unique** (pas de nouvelle page).
- Rester **minimal** : pas de modals, pas de toasts supplémentaires, pas de filtres, pas de pagination, pas de bouton « refresh » si ce n’est pas strictement nécessaire.
- Tailwind est chargé via CDN : **réutiliser** les classes/tons déjà présents (palette `slate`, bordures, etc.) et ne pas introduire de nouveau design system.
- Ne pas modifier le backend pour cette tâche (sauf incompatibilité bloquante clairement identifiée, auquel cas proposer le plus petit correctif possible).
- Ne pas implémenter d’autres tâches du TODO (ex: `F04` gestion d’erreurs avancée) : ici, uniquement l’affichage conditionnel + rendu de la liste.
- Ne pas garder deux listes (users + articles) : **remplacer** la section “Utilisateurs” existante par “Articles” (même emplacement, même esprit minimaliste).

## Contexte technique

### UI existante

- Onglets déjà en place (F06) et état UI dans `public/app.js` :
  - `state.isAuthenticated` (boolean)
  - `state.activeTab` (`"login" | "register" | "logout"`)
- Les actions `login` et `logout` mettent déjà à jour `state.isAuthenticated`.
- Il existe déjà une section “Utilisateurs” dans `public/index.html` et des helpers de rendu dans `public/app.js` (ex: `renderUsers`, `refreshUsers`) : l’objectif est de **transposer** cette logique sur “Articles”.

### Endpoints

- `GET /api/articles` : liste des articles, **protégée** par le cookie de session (middleware `requireAuth`).
  - Si non authentifié : `401` + JSON `{ "error": "UNAUTHENTICATED" }`
- `POST /api/auth/login` : crée/rotate une session et pose le cookie
- `POST /api/auth/logout` : supprime la session + supprime le cookie (réponse `204` possible)

### Cookies / fetch

- Cookie de session `httpOnly` : le frontend ne peut pas le lire via `document.cookie`.
- Les appels vers l’API doivent envoyer le cookie automatiquement via `fetch(..., { credentials: "include" })`.
  - Dans `public/app.js`, `postJson(...)` et `getJson(...)` utilisent déjà `credentials: "include"` : conserver ce comportement.

### Modèle d’article

L’API renvoie des objets de type `Article` :

- `id: string`
- `name: string`
- `price: number`
- `qty: number`

Côté UI, rester tolérant (rendu défensif) : si certains champs sont manquants / inattendus, afficher une valeur de secours (ex: `(sans nom)`, `—`).

## Étapes recommandées

1. Dans `public/index.html`, remplacer la section “Utilisateurs” par une section “Articles” :

   - un titre,
   - une zone de message (non connecté),
   - une zone de liste (connecté), par ex. une `<ul>`.

   Conserver les classes Tailwind existantes (structure, bordures, `slate-*`, etc.).

2. Dans `public/app.js`, remplacer l’état et le rendu “users” par “articles” :

   - Remplacer `state.users` par `state.articles` (ou équivalent),
   - Remplacer les `usersMessage/usersList` par `articlesMessage/articlesList`,
   - Remplacer `renderUsers(...)` par `renderArticles(...)`.

3. Implémenter une requête `GET /api/articles` côté frontend (sans créer de grosse couche abstraite) :

   - réutiliser `getJson("/api/articles")`
   - en cas de `401`/`403`, considérer l’utilisateur comme non authentifié côté UI (au minimum : afficher le message et ne pas afficher la liste)

4. Déclencher le chargement de la liste au bon moment :

   - après un `login` réussi : charger et afficher la liste des articles
   - après un `logout` réussi : vider la liste + afficher le message « non connecté »

5. Au chargement de page : reprendre le comportement “optionnel” existant (déjà présent pour une ressource protégée) :

   - tenter `GET /api/articles` au chargement et, si `200`, basculer `isAuthenticated=true` et afficher la liste
   - si `401`/`403`, ne rien faire (rester en mode non connecté)

## Critères de validation

- [ ] En étant déconnecté, la page affiche un message et **n’affiche pas** la liste des articles.
- [ ] Après un login réussi, la liste des articles apparaît et contient les articles renvoyés par l’API.
- [ ] Après un logout réussi, la liste disparaît et le message « non connecté » réapparaît.
- [ ] La requête `GET /api/articles` inclut `credentials: "include"` (directement ou via `getJson`).
- [ ] Le rendu est simple et lisible (au minimum : nom + métadonnées facultatives `price`, `qty`, `id`).
- [ ] Le code reste minimal et compréhensible (pas de refactor massif, pas de nouvelle archi).

## Cas limites (à gérer simplement)

- `GET /api/articles` renvoie `401` (session expirée / cookie invalide) : afficher le message « non connecté » et ne pas afficher la liste.
- Réponse API inattendue : afficher un message minimal via `setStatus(...)` (sans implémenter une gestion d’erreurs complète).
