# A05 — Middleware `requireAuth` (cookie `sid` → session → user)

## Role

Tu es un développeur backend TypeScript senior spécialisé Express, sécurité web basique (cookies + sessions) et typage strict (TS `strict: true`). Tu privilégies une implémentation minimale, pédagogique et robuste.

## Objectif

Ajouter un middleware Express `requireAuth` basé sur le cookie de session `sid` qui :

- Lit le cookie `sid` depuis l’en-tête `Cookie`.
- Résout la session via le store (`sessionId` → `userId`) avec gestion d’expiration.
- Récupère l’utilisateur associé au `userId`.
- Attache un utilisateur **safe** à la requête (ex: `req.user = { id, email, displayName }`).
- Bloque l’accès si non authentifié (réponse `401` JSON).

Cette tâche ne doit PAS protéger des routes elle-même (ce sera `A06`), elle doit seulement fournir le middleware prêt à être utilisé.

## Format de sortie

Créer / modifier uniquement du code backend TypeScript sous `src/`.

Sorties attendues :

- Un middleware exporté (fonction) : `requireAuth()` ou `requireAuth`.
- Typage Express pour accéder à `req.user` sans `any`.

Fichiers typiquement concernés (à adapter à ton implémentation) :

- `src/middlewares/requireAuth.ts` (nouveau)
- `src/types/express.d.ts` (nouveau, pour la déclaration merging)
- `src/auth/userStore.ts` (modif minimale si nécessaire pour lookup par id)
- (optionnel) `src/auth/cookies.ts` ou `src/utils/cookies.ts` si tu extrais `getCookie` pour éviter la duplication

## Contraintes

- Ne pas introduire de framework / librairie d’auth (Passport, etc.).
- Ne pas lire le cookie côté frontend : ici on est uniquement côté backend.
- Ne pas modifier l’UX ni le frontend.
- Ne pas cocher `TODO.md`.
- Code minimal : éviter les abstractions inutiles.
- Respecter le style d’erreur JSON déjà utilisé : `{ "error": "CODE" }` (+ `details` si utile).

## Contexte technique

### Cookie de session

- Le cookie s’appelle `sid` (voir `src/middlewares/api.ts`).
- Le serveur utilise déjà `res.cookie("sid", ...)` au login et `res.clearCookie("sid")` au logout.
- Il n’y a pas de `cookie-parser` : actuellement le parsing est fait manuellement dans `api.ts` (fonction `getCookie`).

### Store de sessions

- `src/auth/sessionStore.ts` expose `getSession(sessionId)` qui retourne `Session | null`.
- La session contient `userId` et peut expirer (`expiresAt`). `getSession` supprime les sessions expirées.

### Store utilisateurs

- `src/auth/userStore.ts` stocke des comptes (`UserAccount`) en RAM.
- Il existe `getUserAccountByEmail(...)`, mais pas de lookup par `id`.
- Pour `requireAuth`, tu auras besoin d’un accès `userId → user`.

### Typage Express

- Le projet est en `strict: true` et `tsconfig.json` inclut uniquement `src/`.
- Le typage de `req.user` doit être fait via declaration merging (ex: `src/types/express.d.ts`).

## Étapes recommandées

1. Définir un type utilisateur « safe » attaché à la requête, par exemple :

   - `type AuthUser = { id: string; email: string; displayName: string }`

2. Ajouter un lookup par id dans `userStore` :

   - Introduire une map `usersById` et l’alimenter dans `createUserAccount`.
   - Exporter `getUserAccountById(id: string): UserAccount | null`.

3. Implémenter `requireAuth` :

   - Lire `sid` depuis `req.headers.cookie`.
   - Si absent → `401` JSON.
   - Appeler `getSession(sid)`.
   - Si session absente/expirée → `401` JSON.
   - Récupérer le compte via `getUserAccountById(session.userId)`.
   - Si user introuvable → (optionnel) supprimer la session (`deleteSession`) puis `401` JSON.
   - Attacher `req.user = { id, email, displayName }`.
   - Appeler `next()`.

4. Déclarer le typage Express :

   - Créer `src/types/express.d.ts` avec :
     - `declare global { namespace Express { interface Request { user?: AuthUser } } }`
   - Vérifier que TS le prend en compte (fichier sous `src/`).

5. (Optionnel mais recommandé) Factoriser `getCookie` :
   - Extraire la fonction `getCookie(cookieHeader, name)` dans un module partagé.
   - Mettre à jour `src/middlewares/api.ts` pour importer ce helper (sinon duplication acceptée mais moins propre).

## Critères de validation

- [ ] Un middleware `requireAuth` existe et est exporté.
- [ ] Sans cookie `sid`, une route protégée par `requireAuth` répond `401` avec `{ "error": "..." }`.
- [ ] Avec un `sid` expiré ou inexistant, réponse `401`.
- [ ] Avec un `sid` valide, `req.user` est défini (sans champs sensibles : pas de hash/salt).
- [ ] Le projet compile en TypeScript (`npm run build`) sans erreurs de types.

## Cas limites à couvrir

- Cookie header absent / mal formé (ne doit pas throw).
- Cookie `sid` non décodable (fallback simple).
- Session présente mais user supprimé/introuvable : comportement déterministe (recommandé : invalider session et répondre 401).

## Notes

- Cette tâche prépare le terrain pour `A06` (protéger `GET /api/users`). Dans `A05`, tu peux ajouter un exemple d’usage dans un commentaire ou une petite démonstration locale, mais évite de changer le routing de prod si ce n’est pas demandé.
