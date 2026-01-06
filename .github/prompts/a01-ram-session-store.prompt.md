# Role

Tu es un développeur backend TypeScript/Express pragmatique, orienté simplicité et pédagogie.

# Objectif

Implémenter un **stockage de sessions en RAM** permettant d’associer un `sessionId` à un `userId`.

Ce stockage servira de base aux tâches suivantes (A03–A05) : création de session au login, lecture depuis un cookie, suppression au logout.

Optionnel (mais recommandé) : gérer une **expiration** (TTL) des sessions.

# Format de sortie

- Ajout d’un petit module TypeScript dédié au stockage de sessions RAM.
  - Recommandation : `src/auth/sessionStore.ts` (créer le dossier `src/auth/` si besoin).
- Éventuellement ajout d’un type simple de session dans `src/types/` (1 fichier max) si cela rend le code plus lisible.
- Aucun changement du frontend requis.
- Aucune modification de `TODO.md` (ne pas cocher A01).

# Contraintes

- Rester minimal : **pas de dépendance** externe (pas de Redis, pas de libs de session, pas de DB).
- Ne pas implémenter les routes `register/login/logout` dans cette tâche (elles viendront ensuite).
- Solution compatible avec le projet en ESM (voir `"type": "module"` et `moduleResolution: "nodenext"`).
  - Les imports internes dans `src/` doivent rester cohérents avec le projet (imports en `.js` dans les fichiers TS).
- Le stockage est en mémoire : il est normal qu’il soit perdu au redémarrage.

# Contexte technique

- Le serveur Express est défini dans [src/server.ts](src/server.ts) et monte l’API sur `/api` via [src/middlewares/api.ts](src/middlewares/api.ts).
- Le projet vise un mode RAM et un mode MariaDB, mais A01 ne concerne **que** la RAM.
- Les UUID sont déjà utilisés dans le projet (voir `randomUUID` dans [src/middlewares/RAMResource.ts](src/middlewares/RAMResource.ts)).

# Spécification (API du module)

Le module de sessions RAM doit fournir une API **très simple** (functions ou petite factory), par exemple :

- `createSession(userId: string, options?) => { sessionId: string; userId: string; expiresAt?: number }`
  - Génère un `sessionId` (UUID) et l’enregistre.
- `getSession(sessionId: string) => { sessionId: string; userId: string; expiresAt?: number } | null`
  - Retourne `null` si la session n’existe pas.
  - Si une expiration est implémentée et que la session est expirée : la session doit être traitée comme inexistante (et idéalement supprimée).
- `deleteSession(sessionId: string) => void`
  - Idempotent : ne doit pas throw si l’id n’existe pas.

Recommandation de structure interne :

- Utiliser un `Map<string, Session>` en mémoire.
- Pour l’expiration (si choisie) : stocker `expiresAt` en epoch ms (`Date.now()`), et faire un nettoyage “lazy” au moment du `getSession`.

## Expiration (optionnel)

Si tu ajoutes un TTL, garder ça simple :

- `SESSION_TTL_MS` en constante (ex: 7 jours) **ou** configurable via `process.env.SESSION_TTL_MS` (en string → number).
- Si la valeur d’env est absente ou invalide : fallback sur une constante.

Ne pas sur-ingénier : pas de cron, pas de timers obligatoires.

# Étapes (recommandées)

1. Créer le type de session (inline ou fichier dédié)

- Champs minimaux : `sessionId`, `userId`.
- Si expiration : `expiresAt?: number`.

2. Implémenter le store RAM

- Stockage via `Map`.
- `createSession` génère un UUID (`randomUUID()`), construit l’objet session, l’insère dans la map et le retourne.
- `getSession` vérifie l’existence ; si expirée (si TTL) → supprime + retourne `null`.
- `deleteSession` supprime dans la map.

3. Ajouter une mini “surface de test manuel” (optionnel)

- Optionnel : un tout petit snippet d’usage (dans le module, via une fonction exportée ou dans un commentaire de doc) montrant comment l’utiliser depuis les handlers auth.
- Ne pas ajouter de framework de tests si le projet n’en a pas.

# Critères de validation

- Le code compile avec `npm run build`.
- `createSession` retourne un `sessionId` unique (UUID) et associe correctement `userId`.
- `getSession` retourne `null` pour un `sessionId` inconnu.
- `deleteSession` est idempotent.
- Si expiration implémentée :
  - Une session expirée est considérée comme inexistante (`getSession` retourne `null`).
  - Le comportement est déterministe et simple (pas de race/timers nécessaires).

# Notes

- Cette tâche doit rester indépendante des cookies : le cookie sera géré dans A03/A05.
- Le store doit être facilement remplaçable par une implémentation MariaDB plus tard (S03), sans bloquer l’avancement : éviter de disperser la logique “session” dans plusieurs endroits.
