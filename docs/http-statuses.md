# Statuts HTTP — Référence

Ce document définit les statuts HTTP attendus pour les routes actuellement exposées par l’application.

## Principes

- Les routes de création (`POST`) renvoient `201` en cas de succès.
- Les routes de suppression renvoient `204` en cas de succès.
- Les erreurs de validation renvoient `400`.
- L’absence d’authentification (cookie/session invalide) renvoie `401`.
- Une ressource inexistante renvoie `404`.
- Les conflits fonctionnels (ex: email déjà utilisé) renvoient `409`.
- Les erreurs inattendues renvoient `500`.

## Routes

### Santé

- `GET /api/health`
  - Succès → `200`

### Authentification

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
  - Succès (y compris si déjà déconnecté) → `204`
  - Erreur interne → `500`

### Middleware d’authentification

- `requireAuth` (appliqué à `/api/articles/*`)
  - Session absente/invalide/expirée → `401`

### Articles (routes protégées)

- `GET /api/articles`

  - Succès → `200`

- `GET /api/articles/:id`

  - Trouvé → `200`
  - Inexistant → `404`

- `POST /api/articles`

  - Succès (création) → `201`
  - Requête invalide (validation) → `400`

- `DELETE /api/articles/:id`
  - Succès → `204`
  - Politique actuelle si l’ID est inexistant : `204` silencieux (ce choix est à traiter dans B08 si nécessaire).

### Route utilitaire

- `GET /hello`
  - Succès → `200`
