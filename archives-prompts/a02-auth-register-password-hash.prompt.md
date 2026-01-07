# Role

Tu es un développeur backend senior TypeScript/Express pragmatique, orienté simplicité et pédagogie.

# Objectif

Implémenter l’endpoint `POST /api/auth/register` (création de compte) avec **mot de passe hashé** (aucun mot de passe en clair stocké).

Le frontend appelle déjà cette route avec `{ email, displayName, password }`.

# Format de sortie

- Modifications TypeScript dans les fichiers existants.
- Ajout de petits modules dédiés si nécessaire (max 2 fichiers) pour garder le code lisible (ex: stockage users auth + fonctions de hash).
- Aucun changement du frontend requis.
- Ne pas modifier `TODO.md` (ne pas cocher A02).

# Contraintes

- Rester minimal : pas d’ORM, pas de framework auth, pas de dépendance externe obligatoire.
  - Recommandé : utiliser `node:crypto` (hash natif) plutôt qu’ajouter `bcrypt`.
- Ne pas implémenter le login, cookie ou session dans cette tâche (A03/A05).
- Respecter le style ESM du projet (`"type": "module"`, imports internes en `.js`).
- Les réponses API doivent être simples et cohérentes (JSON, statuts corrects).
- Ne jamais renvoyer ni stocker le mot de passe en clair.

# Contexte technique

- L’API est montée sur `/api` dans [src/server.ts](src/server.ts) via [src/middlewares/api.ts](src/middlewares/api.ts).
- Actuellement, seule la ressource `/api/users` existe (RAM) via [src/middlewares/resource.ts](src/middlewares/resource.ts) et [src/middlewares/RAMResource.ts](src/middlewares/RAMResource.ts).
- Le frontend envoie déjà les requêtes suivantes :
  - `POST /api/auth/register` avec `{ email, displayName, password }`
  - (plus tard) `POST /api/auth/login`, `POST /api/auth/logout`
    Voir [public/app.js](public/app.js).
- Le type `User` actuel dans [src/types/User.ts](src/types/User.ts) **ne contient pas** de champs de mot de passe : ne pas y mettre `password`.

# Spécification API

## Route

- `POST /api/auth/register`
  - Body JSON :
    - `email` (string, non vide, contient `@`, trim)
    - `displayName` (string, non vide, trim)
    - `password` (string, non vide)
  - Statut :
    - `201` si création OK
    - `400` si validation invalide
    - `409` si email déjà utilisé (recommandé, sinon `400` mais documenter le choix)

## Réponse succès (recommandée)

- JSON représentant l’utilisateur créé **sans informations sensibles**.
- Minimalement : `{ id, email, displayName }`.

## Réponse erreur (minimaliste)

- JSON : `{ "error": "CODE" }`
- Optionnel si utile : `details: string[]` (déjà utilisé par la validation users)

Codes recommandés :

- `VALIDATION_ERROR`
- `EMAIL_ALREADY_EXISTS`

# Stockage côté serveur (RAM)

Dans l’état actuel, il n’y a pas encore MariaDB pour l’auth.

Implémenter un stockage RAM minimal des comptes permettant :

- créer un utilisateur avec un id
- retrouver un utilisateur par email (pour détecter les doublons)

Recommandations de design :

- Introduire un type distinct pour l’auth, par exemple :
  - `AuthUser` ou `UserAccount` : `{ id, email, displayName, passwordHash, passwordSalt, ... }`
- Ne pas exposer `passwordHash/passwordSalt` dans la réponse HTTP.
- Garder le stockage encapsulé dans un module (ex: `src/auth/userStore.ts`) plutôt que de le disperser dans le router.

# Hash du mot de passe (sans dépendance externe)

Utiliser `node:crypto` avec une approche simple et pédagogique :

- `scrypt` (recommandé) ou `pbkdf2`
- Générer un `salt` aléatoire par utilisateur (ex: 16 bytes)
- Stocker :
  - `passwordSalt` (base64 ou hex)
  - `passwordHash` (base64 ou hex)
  - (optionnel) paramètres si nécessaires (N/r/p pour scrypt, itérations pour pbkdf2)

Points d’attention :

- Utiliser une comparaison sûre lors de la vérification (sera surtout utilisée en A03) : `timingSafeEqual`.
- Mais dans A02, on a uniquement besoin de **créer** et stocker le hash.

# Étapes (recommandées)

1. Ajouter un sous-router auth

- Dans [src/middlewares/api.ts](src/middlewares/api.ts), monter un router `app.use("/auth", auth())`.
- Créer `src/middlewares/auth.ts` (ou `src/auth/router.ts`) qui retourne un `Router()`.

2. Ajouter la validation du payload register

- Implémenter un validateur minimal (à la main) pour `{ email, displayName, password }`.
- Rejeter les champs inattendus (ou les ignorer), mais être cohérent et documenter le choix.

3. Implémenter le hash + stockage

- Créer une fonction `hashPassword(password)` qui retourne `{ salt, hash }`.
- Créer une fonction `createUserAccount({ email, displayName, password })`.
- Gérer l’unicité email.

4. Implémenter le handler `POST /api/auth/register`

- `json()` middleware.
- Validation → 400.
- Email déjà pris → 409.
- Sinon créer et renvoyer l’utilisateur public → 201.

# Critères de validation

- `POST /api/auth/register` avec un payload valide renvoie `201` et un JSON utilisateur **sans** hash/salt/password.
- Un mot de passe n’est jamais stocké en clair.
- Deux utilisateurs ne peuvent pas partager le même email (réponse `409` recommandée).
- Le code compile avec `npm run build`.
- Le handler est accessible via `POST http://localhost:3000/api/auth/register`.

# Cas limites à tester manuellement

- Body non-objet (string, array, null) → 400
- `email` vide / sans `@` / avec espaces → 400
- `displayName` vide → 400
- `password` vide → 400
- Deux registers avec le même email → 409

# Notes

- Ne pas brancher les cookies/sessions ici.
- Le format exact de l’objet utilisateur “public” peut être minimal tant qu’il est cohérent et non-sensible.
- Anticiper A03 : conserver (en RAM) suffisamment d’infos pour retrouver un compte par email et vérifier le password plus tard.
