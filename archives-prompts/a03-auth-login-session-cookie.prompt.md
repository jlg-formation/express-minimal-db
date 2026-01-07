# Role

Tu es un développeur backend senior TypeScript/Express pragmatique, orienté simplicité et pédagogie.

# Objectif

Implémenter `POST /api/auth/login` :

- vérifier les identifiants (email + mot de passe)
- créer **ou faire tourner** une session côté serveur (RAM)
- envoyer au client un cookie contenant le `sessionId`

# Format de sortie

- Modifications TypeScript dans les fichiers existants.
- Ajout éventuel d’un petit helper (1 fichier max) si nécessaire (ex: parsing cookie, verifyPassword).
- Aucun changement du frontend requis dans cette tâche.
- Ne pas modifier `TODO.md` (ne pas cocher A03).

# Contraintes

- Rester minimal : pas de dépendance externe (pas de passport, pas de cookie-parser obligatoire, pas de DB).
- Respecter l’ESM du projet (`"type": "module"`, imports internes en `.js`).
- Ne pas implémenter `logout` ni `requireAuth` dans cette tâche (A04/A05).
- Ne pas renvoyer d’informations sensibles (jamais `passwordHash`/`salt`, et éviter de renvoyer le `sessionId` dans le JSON).

# Contexte technique

- L’API est montée sur `/api` dans [src/server.ts](src/server.ts) via [src/middlewares/api.ts](src/middlewares/api.ts).
- Les comptes auth RAM existent déjà dans [src/auth/userStore.ts](src/auth/userStore.ts) :
  - `getUserAccountByEmail(email)` retourne `{ id, email, displayName, passwordSalt, passwordHash, ... } | null`.
- Le store de sessions RAM existe déjà dans [src/auth/sessionStore.ts](src/auth/sessionStore.ts) :
  - `createSession(userId)` / `deleteSession(sessionId)` / `getSession(sessionId)`.
- Le frontend appelle déjà `POST /api/auth/login` avec `{ email, password }` (voir [public/app.js](public/app.js)).
  - Attention : tant que `F02` n’est pas fait, il faudra utiliser `fetch(..., { credentials: "include" })` pour que le cookie soit bien persisté côté navigateur.

# Spécification API

## Route

- `POST /api/auth/login`
  - Body JSON :
    - `email` (string, non vide, trim)
    - `password` (string, non vide)
  - Statuts :
    - `200` si login OK
    - `400` si validation invalide
    - `401` si identifiants invalides

## Réponse succès (recommandée)

- JSON minimal, sans secret, par exemple :
  - `{ "id": "...", "email": "...", "displayName": "..." }`

## Réponse erreur (minimaliste)

- `400` → `{ "error": "VALIDATION_ERROR", "details": string[] }`
- `401` → `{ "error": "INVALID_CREDENTIALS" }`

# Cookie de session

Définir un nom de cookie unique et stable (ex: `sid`).

À la réussite du login :

- Créer une session via `createSession(account.id)`
- Envoyer un cookie HTTP-only contenant le `sessionId`

Options cookie minimales (sans sur-optimiser : A07 détaillera) :

- `httpOnly: true`
- `sameSite: "lax"`
- `path: "/"`
- `secure: false` en dev (HTTP localhost)
- Optionnel : `maxAge` aligné avec le TTL choisi dans le store

## Rotation de session

But : éviter de conserver une ancienne session si l’utilisateur se relog.

Approche minimale acceptable :

- Toujours générer une nouvelle session et écraser le cookie (rotation).

Approche un peu plus complète (recommandée si simple) :

- Si une session cookie existe déjà, tenter de supprimer l’ancienne session (`deleteSession(oldSessionId)`) avant de créer la nouvelle.
  - Sans dépendance, lire `req.headers.cookie` et extraire `sid` via un helper minimal.

# Vérification du mot de passe

Le hash est actuellement produit via `scrypt` dans [src/auth/userStore.ts](src/auth/userStore.ts) avec :

- `passwordSalt` (base64)
- `passwordHash` (base64)

Pour vérifier :

1. Récupérer le compte par email
2. Recalculer le hash avec `scrypt(password, saltBytes, 64)`
3. Comparer avec `timingSafeEqual(Buffer.from(storedHash,"base64"), computedHash)`

Recommandation :

- Ajouter un helper `verifyPassword(password, account)` soit dans `userStore.ts`, soit dans un petit fichier `src/auth/password.ts`.

# Étapes (recommandées)

1. Ajouter une validation du body login

- Rejeter body non-objet
- `email` : non vide + contient `@` (validation minimaliste, cohérente avec register)
- `password` : string non vide

2. Implémenter la vérification des identifiants

- `getUserAccountByEmail(email)`
- si null → `401 INVALID_CREDENTIALS`
- `verifyPassword(...)` → si false → `401 INVALID_CREDENTIALS`

3. Implémenter la création/rotation de session

- Optionnel : lire le cookie existant `sid` et faire `deleteSession(oldSid)`
- `createSession(account.id)`

4. Envoyer le cookie

- Utiliser `res.cookie(...)` (Express) ou `res.setHeader("Set-Cookie", ...)` si vous préférez éviter toute ambiguïté.
- Toujours mettre `httpOnly`.

5. Répondre en `200` avec un JSON utilisateur public

# Critères de validation

- `POST /api/auth/login` avec un compte existant + bon password → `200` + header `Set-Cookie` contenant le cookie `sid`.
- Mauvais password ou email inconnu → `401` avec `{ "error": "INVALID_CREDENTIALS" }`.
- Payload invalide → `400` avec `{ "error": "VALIDATION_ERROR", "details": [...] }`.
- Le code compile avec `npm run build`.

# Cas limites à tester manuellement

- Body non-objet / manquant → 400
- Email en majuscules (normalisation) : le login doit fonctionner si le compte a été créé avec une autre casse
- Relog après un login : cookie écrasé (rotation) ; si suppression ancienne session implémentée, vérifier qu’elle ne reste pas valide

# Notes

- Ne pas implémenter la lecture du cookie côté serveur pour protéger des routes : ce sera fait dans `A05 requireAuth`.
- `F02` (credentials include) sera nécessaire pour que le cookie soit conservé par le navigateur via `fetch`.
