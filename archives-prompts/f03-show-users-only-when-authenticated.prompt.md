# F03 — Afficher la liste des utilisateurs uniquement si connecté

## Role

Tu es un développeur frontend senior (vanilla JS + Tailwind via CDN) spécialisé dans les UIs minimalistes et pédagogiques. Tu sais intégrer une API Express authentifiée via cookie de session `httpOnly`, sans framework et sans sur-ingénierie.

## Objectif

Afficher la liste des utilisateurs **uniquement** quand l’utilisateur est authentifié.

- Si l’utilisateur **n’est pas authentifié** : ne pas afficher la liste, afficher un **message simple** du type « Connectez-vous pour voir la liste des utilisateurs. »
- Si l’utilisateur **est authentifié** : afficher la liste des utilisateurs (récupérée depuis l’API), de manière lisible et minimale.

Le but est que le frontend reflète correctement la contrainte backend : `GET /api/users` est protégé par session.

## Format de sortie

Modifier uniquement le frontend statique :

- `public/index.html`
- `public/app.js`

Aucun nouveau fichier, aucune librairie, aucun framework.

## Contraintes

- Rester **sur une page unique** (pas de nouvelle page).
- Rester **minimal** : pas de modals, pas de toasts supplémentaires, pas de filtres, pas de bouton « refresh » si ce n’est pas strictement nécessaire.
- Tailwind est chargé via CDN : **réutiliser** les classes/tons déjà présents (palette `slate`, bordures, etc.) et ne pas introduire de nouveau design system.
- Ne pas modifier le backend pour cette tâche (sauf incompatibilité bloquante clairement identifiée, auquel cas proposer le plus petit correctif possible).
- Ne pas implémenter d’autres tâches du TODO (ex: `F04` gestion d’erreurs avancée) : ici, uniquement l’affichage conditionnel + rendu de la liste.

## Contexte technique

### UI existante

- Onglets déjà en place (F06) et état UI dans `public/app.js` :
  - `state.isAuthenticated` (boolean)
  - `state.activeTab` (`"login" | "register" | "logout"`)
- Les actions `login` et `logout` mettent déjà à jour `state.isAuthenticated`.

### Endpoints

- `GET /api/users` : liste des utilisateurs, **protégée** par le cookie de session (middleware `requireAuth`).
  - Si non authentifié : `401` + JSON `{ "error": "UNAUTHENTICATED" }`
- `POST /api/auth/login` : crée/rotate une session et pose le cookie
- `POST /api/auth/logout` : supprime la session + supprime le cookie (réponse `204` possible)

### Cookies

- Cookie de session `httpOnly` : le frontend ne peut pas le lire via `document.cookie`.
- Les appels vers l’API doivent envoyer le cookie automatiquement via `fetch(..., { credentials: "include" })`.
  - `postJson(...)` le fait déjà ; il faudra aussi le faire pour la requête `GET /api/users`.

## Étapes recommandées

1. Ajouter une section « Utilisateurs » dans `public/index.html` (sous la zone d’auth, ou à un endroit logique) avec :

   - un titre,
   - une zone de message (non connecté),
   - une zone de liste (connecté), par ex. une `<ul>`.

2. Dans `public/app.js`, ajouter un petit rendu conditionnel basé sur `state.isAuthenticated` :

   - si `false` : afficher le message et cacher la liste,
   - si `true` : cacher le message et afficher la liste.

3. Implémenter une requête `GET /api/users` côté frontend (sans créer de grosse couche abstraite) :

   - utiliser `fetch("/api/users", { credentials: "include" })`
   - gérer la réponse JSON
   - en cas de `401`, considérer l’utilisateur comme non authentifié côté UI (au minimum : afficher le message et ne pas afficher la liste)

4. Déclencher le chargement de la liste au bon moment :

   - après un `login` réussi : charger et afficher la liste
   - après un `logout` réussi : vider la liste + afficher le message « non connecté »

5. Garder la limite pédagogique existante (comme F06) :
   - au chargement de page, il est acceptable de partir de `isAuthenticated=false` sans endpoint `/api/auth/me`.
   - Optionnel (uniquement si très simple et sans endpoint nouveau) : tenter `GET /api/users` au chargement et, si `200`, basculer `isAuthenticated=true` et afficher la liste.

## Critères de validation

- [ ] En étant déconnecté, la page affiche un message et **n’affiche pas** la liste des utilisateurs.
- [ ] Après un login réussi, la liste des utilisateurs apparaît et contient les utilisateurs renvoyés par l’API.
- [ ] Après un logout réussi, la liste disparaît et le message « non connecté » réapparaît.
- [ ] La requête `GET /api/users` inclut `credentials: "include"`.
- [ ] Le code reste minimal et compréhensible (pas de refactor massif, pas de nouvelle archi).

## Cas limites (à gérer simplement)

- `GET /api/users` renvoie `401` (session expirée / cookie invalide) : afficher le message « non connecté » et ne pas afficher la liste.
- Réponse API inattendue : afficher un message minimal via `setStatus(...)` (sans implémenter une gestion d’erreurs complète).
