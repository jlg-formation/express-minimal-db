# Erreurs API — Format JSON

Ce document définit le format d’erreur JSON minimal et cohérent renvoyé par l’API.

## Format

### Structure minimale

Toute réponse d’erreur au format JSON respecte la structure suivante :

```json
{ "error": "CODE" }
```

- `error` est une chaîne de caractères stable.
- `CODE` est en MAJUSCULES, avec `_`.

### Champ optionnel `details`

Par souci de pédagogie, un champ `details` peut être ajouté **uniquement** pour les erreurs de validation.

Exemple :

```json
{ "error": "VALIDATION_ERROR", "details": ["message 1", "message 2"] }
```

En dehors de `VALIDATION_ERROR`, l’API ne renvoie pas `details`.

## Quand l’utiliser (mapping statut → erreur)

- `400` (validation) → `VALIDATION_ERROR`
- `401` (non authentifié) → `UNAUTHENTICATED`
- `403` (authentifié mais non autorisé) → `FORBIDDEN`
  - Remarque : ce cas n’est pas utilisé dans l’état actuel du code, mais le code est réservé.
- `404` (ressource introuvable) → `NOT_FOUND`
- `500` (erreur inattendue) → `INTERNAL_ERROR`

## Codes utilisés dans le projet

- `VALIDATION_ERROR` : la requête ne respecte pas le format attendu.
- `UNAUTHENTICATED` : l’utilisateur n’est pas authentifié (cookie/session absent, invalide ou expiré).
- `FORBIDDEN` : l’utilisateur est authentifié mais ne dispose pas des droits requis (réservé).
- `NOT_FOUND` : la ressource demandée n’existe pas.
- `INVALID_CREDENTIALS` : email/mot de passe invalides au login.
- `EMAIL_ALREADY_EXISTS` : email déjà utilisé à l’inscription.
- `INTERNAL_ERROR` : erreur inattendue.

## Exemples

- Validation (400)
  - `{ "error": "VALIDATION_ERROR", "details": ["email must be a valid email string"] }`
- Non authentifié (401)
  - `{ "error": "UNAUTHENTICATED" }`
- Introuvable (404)
  - `{ "error": "NOT_FOUND" }`
- Erreur interne (500)
  - `{ "error": "INTERNAL_ERROR" }`
