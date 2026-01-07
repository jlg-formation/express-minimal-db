-

# B06 — Définir les statuts HTTP attendus par route

## Role

Vous êtes un développeur senior TypeScript/Express, rigoureux sur le design d’API. Votre responsabilité est de rendre les statuts HTTP explicites, cohérents et documentés, tout en conservant une implémentation minimaliste et pédagogique.

## Objectif

Définir (et faire respecter dans le code lorsque nécessaire) les statuts HTTP attendus pour chaque endpoint exposé par l’application.

Le périmètre inclut :

- les routes API sous `/api/*`
- la route utilitaire `/hello` (si vous la retenez dans l’inventaire)
- les scénarios de succès et les scénarios d’erreur prévisibles (validation, non-authentification, ressource introuvable, conflit, erreur interne)

## Format de sortie

Produire :

1. Un document de référence unique (au choix) :
   - `docs/http-statuses.md` (à créer), ou
   - une section dédiée dans `README.md` si ce fichier existe déjà
2. Des ajustements de code minimaux afin d’aligner les statuts réellement renvoyés sur le document de référence (ex: éviter les statuts implicites lorsqu’un `201` est attendu).

## Contraintes

- Ne pas ajouter de nouvelles routes, ni de nouvelles pages.
- Ne pas modifier le format des payloads de réponse, sauf exigence stricte liée au statut.
- Ne pas traiter la normalisation du format d’erreurs (cela relève de B07).
- Conserver l’architecture actuelle (Express + middlewares `api()`, `auth()`, `resource()`).
- Ne pas cocher `TODO.md`.
- Respecter `AGENTS.md` : français académique, approche minimaliste.

## Contexte technique

### Montage des routes

- `/api` est monté par `api()` dans `src/server.ts`.
- `api()` monte :
  - `GET /api/health` via `src/middlewares/health.ts`
  - `/api/auth/*` via `src/middlewares/auth.ts`
  - `/api/articles/*` via `src/middlewares/RAMResource.ts` (à travers `src/middlewares/resource.ts`) et protégé par `requireAuth()`.

### Points d’attention

- Le fichier `TODO.md` mentionne historiquement `GET /api/users`, mais aucune route `/api/users` n’est présente dans le code actuel. Dans B06, vous ne devez pas créer cette route : limitez-vous à documenter et à aligner les routes existantes.

## Statuts attendus (référence cible)

Vous devez produire une table « route × scénario → statut ».

### Health

- `GET /api/health`
  - Succès → `200`

### Auth

- `POST /api/auth/register`

  - Succès (compte créé) → `201`
  - Requête invalide (validation) → `400`
  - Email déjà utilisé → `409`
  - Erreur interne → `500`

- `POST /api/auth/login`

  - Succès → `200`
  - Requête invalide (validation) → `400`
  - Identifiants invalides → `401`
  - Erreur interne → `500`

- `POST /api/auth/logout`
  - Succès (même si aucune session active) → `204`
  - Erreur interne → `500`

### Auth guard (middleware)

- Session absente/invalide/expirée (middleware `requireAuth`) → `401`

### Articles (protégé par cookie + session)

- `GET /api/articles`

  - Succès → `200`

- `GET /api/articles/:id`

  - Trouvé → `200`
  - Inexistant → `404`

- `POST /api/articles`

  - Succès (création) → `201` (attention : l’implémentation actuelle de `RAMResource` renvoie typiquement `200` si aucun `res.status(...)` n’est précisé)
  - Requête invalide (validation) → `400`

- `DELETE /api/articles/:id`
  - Succès → `204`
  - Politique « id inexistant » : ne pas la redéfinir dans B06. Si le comportement actuel est `204` silencieux, le document doit l’indiquer, sans refonte (B08 traitera ce choix si nécessaire).

### Route utilitaire

- `GET /hello`
  - Succès → `200`

## Étapes suggérées

1. Inventorier toutes les routes et vérifier les statuts effectivement renvoyés dans le code.
2. Rédiger la table des statuts attendus (document de référence unique).
3. Appliquer les modifications minimales pour aligner l’implémentation sur la table (ex: `POST` de création → `201`).
4. Contrôler que les statuts d’erreur prévisibles correspondent à la table (validation `400`, non-auth `401`, introuvable `404`, conflit `409`, interne `500`).

## Critères de validation

- [ ] Un document unique liste les statuts attendus pour toutes les routes existantes.
- [ ] `GET /api/health` renvoie `200`.
- [ ] `POST /api/auth/register` renvoie `201` en succès et `400/409/500` selon les cas.
- [ ] `POST /api/auth/login` renvoie `200` en succès et `400/401/500` selon les cas.
- [ ] `POST /api/auth/logout` renvoie `204` (y compris si déjà déconnecté).
- [ ] Les routes `/api/articles/*` renvoient `401` lorsque non authentifié.
- [ ] `POST /api/articles` renvoie `201` en succès et `400` en cas de validation invalide.
- [ ] Aucune nouvelle route n’est ajoutée, et le format d’erreurs n’est pas refondu dans cette tâche.
