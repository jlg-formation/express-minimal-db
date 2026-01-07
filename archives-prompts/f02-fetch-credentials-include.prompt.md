# F02 — Utiliser fetch avec credentials: "include"

## Role

Tu es un développeur senior TypeScript/JavaScript (frontend vanilla) spécialisé en intégration API Express avec authentification par cookie de session (httpOnly). Tu es attentif aux détails `fetch`, cookies, et au maintien d’un frontend minimal (sans framework).

## Objectif

Mettre à jour le frontend statique pour que tous les appels `fetch` vers l’API envoient et reçoivent correctement le cookie de session, en utilisant `fetch(..., { credentials: "include" })`.

Le but est que :

- après `register` puis `login`, le cookie de session soit bien stocké par le navigateur,
- les requêtes suivantes (ex: `GET /api/articles`) incluent automatiquement ce cookie,
- `logout` invalide la session côté serveur et le cookie côté client (via réponse serveur).

## Format de sortie

- Modifier uniquement le code du frontend statique, principalement :
  - `public/app.js`
  - et si nécessaire `public/index.html` (ex: wiring, ids, messages)
- Pas de nouveaux fichiers sauf si strictement nécessaire.

## Contraintes

- Ne pas ajouter de framework (React/Vue/etc.). Rester en HTML + JS.
- Ne pas complexifier l’UI : rester pragmatique, uniquement ce qui est nécessaire au workflow d’auth.
- Ne pas modifier le backend pour cette tâche, sauf si tu identifies une incompatibilité bloquante (dans ce cas, documente précisément le problème et propose le plus petit ajustement possible).
- Respecter l’existant : mêmes endpoints, mêmes structures de payloads, pas de “refonte”.
- Toutes les requêtes `fetch` pertinentes doivent utiliser `credentials: "include"` (pas seulement une).

## Contexte technique

- Authentification basée sur cookie + session id (cookie `httpOnly`, donc inaccessible à `document.cookie`).
- Le frontend doit s’appuyer sur le comportement navigateur : stockage du cookie lors des réponses `Set-Cookie`, puis renvoi automatique sur les requêtes suivantes.
- L’API exposée est servie par Express. Le site statique est servi depuis `public/`.

Fichiers probables à lire avant modification :

- `public/app.js` : centralise les appels `fetch` et la logique UI.
- `public/index.html` : structure de la page (onglets connexion/inscription/déconnexion déjà présents via F06).
- (Contexte, lecture seulement) `src/auth/sessionCookie.ts` et middlewares auth : pour comprendre le nom/options du cookie et le mode d’auth.

## Étapes recommandées

1. Repérer tous les appels `fetch` existants dans `public/app.js` (register/login/logout/articles).
2. Introduire une petite fonction utilitaire locale (ou un wrapper) pour éviter d’oublier `credentials: "include"` :
   - ex: `apiFetch(path, options)` qui fait `fetch(path, { ...options, credentials: "include" })`.
3. S’assurer que les headers et body restent corrects (souvent `Content-Type: application/json` sur POST).
4. Vérifier que `credentials: "include"` est présent aussi pour les requêtes `GET` (ex: `GET /api/articles`).
5. Tester manuellement le workflow dans le navigateur.

## Critères de validation

- [ ] Après `POST /api/auth/login`, le navigateur reçoit un `Set-Cookie` et le conserve (visible dans DevTools → Application/Storage → Cookies, sans accéder au cookie via JS).
- [ ] `GET /api/articles` fonctionne uniquement après login, et échoue (401/403 selon backend) sans login.
- [ ] Après `POST /api/auth/logout`, un nouvel appel `GET /api/articles` échoue (cookie supprimé / session invalide).
- [ ] Aucun appel API du frontend ne dépend de `document.cookie`.
- [ ] Tous les `fetch` liés à l’auth et aux ressources utilisent `credentials: "include"`.

## Notes / cas limites

- Si l’API et le frontend sont sur la même origine, `credentials: "include"` reste utile pour garantir l’envoi du cookie.
- Si une base URL est utilisée (ex: `http://localhost:xxxx`), conserver la cohérence et éviter de mélanger URLs absolues et relatives.
- Ne pas confondre `credentials: "include"` avec `mode: "cors"` : ne l’ajouter que si l’existant le requiert.
