# Role

Tu es un développeur backend TypeScript/Express pragmatique, orienté simplicité et pédagogie.

# Objectif

Implémenter `POST /api/auth/logout` :

- supprimer la session côté serveur (RAM)
- supprimer le cookie de session côté client

Le endpoint doit être **idempotent** (logout alors qu’on n’est pas loggé ne doit pas casser).

# Format de sortie

- Modifications TypeScript dans les fichiers existants.
- Ajout éventuel d’un petit helper (1 fichier max) si nécessaire (ex: parsing cookie), mais privilégier la réutilisation du code existant.
- Aucun changement du frontend requis.
- Ne pas modifier `TODO.md` (ne pas cocher A04).

# Contraintes

- Rester minimal : pas de dépendance externe (pas de cookie-parser obligatoire, pas de libs de sessions).
- Respecter l’ESM du projet (`"type": "module"`, imports internes en `.js`).
- Ne pas implémenter `requireAuth` dans cette tâche (A05).
- Ne pas modifier le stockage MariaDB (Sxx).

# Contexte technique

- L’API est montée sur `/api` dans [src/server.ts](src/server.ts) via [src/middlewares/api.ts](src/middlewares/api.ts).
- Le login est géré par `POST /api/auth/login` dans [src/middlewares/api.ts](src/middlewares/api.ts).
  - Le cookie de session est nommé `sid` (constante `SESSION_COOKIE_NAME`).
- Le store de sessions RAM est dans [src/auth/sessionStore.ts](src/auth/sessionStore.ts) avec :
  - `deleteSession(sessionId)`
- Le code contient déjà un helper minimal de lecture de cookie `getCookie(...)` dans [src/middlewares/api.ts](src/middlewares/api.ts).

# Spécification API

## Route

- `POST /api/auth/logout`
  - Body : aucun (ou JSON vide)
  - Statuts (recommandés) :
    - `204` si logout effectué (ou même si aucune session)
    - `500` uniquement en cas d’erreur interne inattendue

## Réponse succès

- `204 No Content`

## Réponse erreur (minimaliste)

- `500` → `{ "error": "INTERNAL_ERROR" }`

# Spécification Cookie

- Supprimer le cookie `sid`.
- La suppression doit être cohérente avec les options utilisées au login (au minimum `path: "/"`).
- En Express, utiliser de préférence :
  - `res.clearCookie("sid", { path: "/" })`

# Comportement attendu

- Si le cookie `sid` est présent :
  - appeler `deleteSession(sid)`
  - supprimer le cookie
  - retourner `204`
- Si le cookie est absent :
  - supprimer le cookie (idempotent / safe)
  - retourner `204`

Ne pas révéler d’information (pas de JSON de debug, pas de renvoi du sessionId).

# Étapes (recommandées)

1. Ajouter la route `POST /auth/logout`

- Dans [src/middlewares/api.ts](src/middlewares/api.ts), ajouter un handler `app.post("/auth/logout", ...)`.
- Utiliser `json()` seulement si nécessaire (pas requis si aucun body).

2. Lire le cookie `sid`

- Réutiliser `SESSION_COOKIE_NAME` et `getCookie(req.headers.cookie, SESSION_COOKIE_NAME)`.

3. Supprimer la session côté serveur

- Si `sid` non-null : appeler `deleteSession(sid)`.

4. Supprimer le cookie côté client

- Appeler `res.clearCookie(SESSION_COOKIE_NAME, { path: "/" })`.

5. Retourner le bon statut

- `res.status(204).end()`.

# Critères de validation

- `POST /api/auth/logout` retourne `204`.
- Avec un cookie `sid` valide :
  - la session est supprimée du store (non récupérable par `getSession` ensuite).
  - le header de réponse contient bien une suppression de cookie (`Set-Cookie` avec expiration/Max-Age approprié).
- Sans cookie `sid` : `204` quand même (idempotent).
- Le code compile avec `npm run build`.

# Cas limites à tester manuellement

- Logout immédiatement après login : le cookie disparaît et la session est supprimée.
- Logout répété (2 fois) : toujours `204`.
- Cookie `sid` présent mais session inconnue côté serveur : `204` (idempotent).

# Notes

- `F02` (credentials include) est nécessaire côté frontend pour que les cookies soient envoyés/reçus via `fetch`.
- `A07` durcira ensuite les options cookies (secure, etc.).
