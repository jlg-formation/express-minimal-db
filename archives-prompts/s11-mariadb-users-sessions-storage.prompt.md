# Rôle

Tu es un architecte logiciel et ingénieur TypeScript senior, expert en Express.js et MariaDB, chargé d’implémenter un stockage persistant pour les utilisateurs et les sessions, avec un basculement propre entre un mode RAM et un mode MariaDB.

# Objectif

Lorsque `STORAGE_MODE=MARIADB`, le serveur doit utiliser les tables `users` et `sessions` pour stocker les comptes utilisateurs et les sessions. Le comportement et les interfaces doivent rester strictement équivalents au mode RAM existant (parité fonctionnelle et contractuelle), afin que les middlewares d’authentification et de protection (`auth`, `requireAuth`) fonctionnent à l’identique.

# Format de sortie

Produis et/ou modifie les fichiers suivants :

- Créer `src/auth/userStore.db.ts` — implémentation MariaDB des opérations utilisateurs (création, recherche, vérification du mot de passe).
- Créer `src/auth/sessionStore.db.ts` — implémentation MariaDB des opérations de session (création, lecture, suppression, TTL).
- Mettre à jour `src/middlewares/auth.ts` — choisir dynamiquement l’implémentation (RAM vs MariaDB) selon `readStorageMode()`.
- Mettre à jour `src/middlewares/requireAuth.ts` — idem : s’appuyer sur l’implémentation correcte pour `getSession()` et `getUserAccountById()`.
- Optionnel: Ajouter un petit module `src/auth/storeSelector.ts` qui centralise la sélection RAM/MariaDB pour éviter la duplication dans les middlewares.

Ne modifie pas les signatures publiques déjà utilisées par les middlewares. Les noms et contrats des fonctions doivent rester compatibles:

- Utilisateurs: `createUserAccount(input)`, `getUserAccountByEmail(email)`, `getUserAccountById(id)`, `verifyPassword(password, account)`.
- Sessions: `createSession(userId, options?)`, `getSession(sessionId)`, `deleteSession(sessionId)`.

# Contraintes

- Langue: français académique (pas de français « inclusif »), conformément à `AGENTS.md`.
- Respecter la parité de comportement avec le mode RAM: mêmes validations, mêmes codes HTTP, même logique métier.
- Sécurité:
  - Utiliser des requêtes préparées/paramétrées (pas de concaténation SQL).
  - Ne jamais stocker les mots de passe en clair: hachage via `scrypt` + sel, identique au mode RAM.
  - Respecter `httpOnly`, `sameSite`, `secure` (déjà gérés par `sessionCookie.ts`).
- Robustesse:
  - Gérer le TTL des sessions (champ `expiresAt`), et l’expiration lors de la lecture.
  - Tolérer l’absence de session (retour `null`) et supprimer les sessions expirées si nécessaire.
- Code:
  - TypeScript strict, style cohérent avec le projet, pas d’entêtes de licence.
  - Ne pas introduire de dépendances inutiles.
  - Préserver les exports existants dans `auth.ts` et `requireAuth.ts`.

# Contexte technique

Tu disposes des éléments suivants:

- Config BDD: voir `src/config/db.ts` (`getMariaDbPool()`, `readMariaDbConfig()`).
- Mode de stockage: `src/config/storageMode.ts` — retourne `"RAM" | "MARIADB"` via `readStorageMode()`.
- RAM existant:
  - `src/auth/userStore.ts` — stockage en mémoire (contrats à répliquer côté MariaDB).
  - `src/auth/sessionStore.ts` — stockage en mémoire (contrats à répliquer côté MariaDB).
- Middlewares:
  - `src/middlewares/auth.ts` — enregistre/login/logout.
  - `src/middlewares/requireAuth.ts` — attache l’utilisateur au `req` si session valide.
- Schéma BDD (créé par `src/scripts/initdb.ts`):
  - `users(id VARCHAR(36), email VARCHAR(255) UNIQUE, displayName VARCHAR(255), passwordSalt VARCHAR(255), passwordHash VARCHAR(255), createdAt BIGINT)`.
  - `sessions(sessionId VARCHAR(36), userId VARCHAR(36), expiresAt BIGINT NULL)`.
  - `articles(...)` (déjà géré; utile pour référence de style dans `MariaDBResource.ts`).
- Exemple d’accès SQL: `src/middlewares/MariaDBResource.ts` (patrons try/catch, `sendError`, conversion types).

# Étapes

1. Créer `userStore.db.ts`:
   - Implémenter `createUserAccount(input)`:
     - Normaliser email et vérifier unicité via SELECT sur `users.email` puis INSERT.
     - Générer `id` (UUID), `createdAt` (timestamp), `passwordSalt` & `passwordHash` via `scrypt` + sel aléatoire.
   - Implémenter `getUserAccountByEmail(email)` et `getUserAccountById(id)` avec SELECT limit 1.
   - Implémenter `verifyPassword(password, account)` identiquement au RAM (mêmes conversions Buffer, `timingSafeEqual`).
2. Créer `sessionStore.db.ts`:
   - `createSession(userId, options?)`: générer `sessionId` (UUID), calculer `expiresAt` selon `SESSION_TTL_MS` ou override, INSERT dans `sessions`.
   - `getSession(sessionId)`: SELECT; si `expiresAt` non nul et ≤ `Date.now()`, supprimer la session en BDD et retourner `null`.
   - `deleteSession(sessionId)`: DELETE.
3. Sélection dynamique:
   - Créer `storeSelector.ts` (ou loger la sélection directement dans les middlewares) qui exporte des alias (`createUserAccount`, `getUserAccountByEmail`, etc.) pointant vers RAM ou MariaDB selon `readStorageMode()`.
4. Intégration:
   - Adapter `auth.ts` et `requireAuth.ts` pour importer les alias (sélectionnée), sans changer leur logique interne.
5. Tests manuels:
   - Mode RAM: vérifier que l’existant fonctionne toujours.

- Mode MariaDB: `npm run startdb` → `npm run initdb` → `.env` avec `STORAGE_MODE=MARIADB`, puis workflow register/login/logout + accès à une ressource protégée (ex: `GET /api/articles`).

# Cas limites

- Email déjà utilisé: respecter la même réponse qu’en RAM (`409` / `EMAIL_ALREADY_EXISTS`).
- Session expirée: `getSession` retourne `null` et supprime la session en BDD.
- Utilisateur introuvable pour une session: supprimer la session et renvoyer `401` via les middlewares (parité avec RAM).
- Pannes BDD: capturer exceptions et retourner `500` via `sendError` quand approprié.
- Cohérence types numériques (BIGINT ↔ number): prudence lors des conversions `expiresAt` et `createdAt`.

# Critères de validation

- Parité comportementale:
  - Les endpoints `register`, `login`, `logout` (et la protection des ressources comme `GET /api/articles`) se comportent à l’identique en RAM et MariaDB (statuts, payloads, erreurs).
- Stockage MariaDB effectif:
  - `users` et `sessions` sont effectivement peuplés (INSERT) et lus (SELECT) quand `STORAGE_MODE=MARIADB`.
- Sécurité:
  - Mots de passe hachés avec `scrypt` + sel, jamais en clair.
  - Requêtes SQL paramétrées, pas d’injection.
- TTL:
  - Les sessions expirées ne sont plus acceptées et sont supprimées à la lecture.
- Sélection dynamique:
  - Un simple changement de `STORAGE_MODE` bascule l’implémentation sans autre modification.
- Qualité code:
  - TypeScript compile (`npm run typecheck` OK). Pas d’imports inutilisés.

# Notes complémentaires

- Ne réaliser aucune migration supplémentaire: `initdb.ts` crée les tables nécessaires.
- S’appuyer sur `getMariaDbPool()` pour obtenir un pool; ne pas récréer de connexions ponctuelles.
- Suivre la structure et le style de `MariaDBResource.ts` pour la gestion d’erreurs et les patrons d’accès SQL.
