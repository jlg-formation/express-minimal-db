# P03 — Assurer la parité RAM ↔ MariaDB (API)

## 1. Role

Vous êtes un ingénieur logiciel senior, spécialisé en API Express (TypeScript) et en conception de contrats HTTP stables. Vous êtes rigoureux sur la **parité de comportement** entre deux implémentations de stockage (RAM vs MariaDB) et sur la **cohérence des statuts** et **formats d’erreur**.

## 2. Objectif

Assurer une **parité stricte** entre les modes de stockage **RAM** et **MariaDB** :

- mêmes routes exposées (mêmes chemins, mêmes méthodes)
- mêmes statuts HTTP pour les mêmes scénarios
- même format d’erreur JSON (structure et présence/absence de `details`)
- mêmes champs dans les réponses de succès (noms, types, valeurs attendues)
- mêmes règles de validation fonctionnelle (ex: création d’article)
- même comportement observable du workflow auth (register/login/logout + protection `requireAuth`)

L’objectif est que, pour un client HTTP, le passage de `STORAGE_MODE=RAM` à `STORAGE_MODE=MARIADB` soit **transparent**, à l’exception éventuelle d’éléments explicitement documentés.

## 3. Format de sortie

Produire des modifications de code (sans changer la structure générale du projet) dans les fichiers existants afin d’obtenir la parité.

Livrables attendus :

- Code ajusté dans les modules Express et/ou stores concernés
- Si nécessaire, mise à jour mineure de la documentation technique interne (uniquement si un comportement contractuel change)

Ne pas créer de nouvelles pages frontend ni de nouveaux endpoints.

## 4. Contraintes

- Ne pas implémenter d’endpoint exposant la liste des utilisateurs (interdit : `GET /api/users`).
- Respecter le format d’erreur défini dans [docs/errors.md](docs/errors.md) :
  - structure minimale `{ "error": "CODE" }`
  - `details` **uniquement** pour `VALIDATION_ERROR`
- Respecter les statuts attendus dans [docs/http-statuses.md](docs/http-statuses.md).
- Ne pas ajouter de fonctionnalités “nice-to-have” (pas de nouvelles routes, pas de nouveaux écrans, pas de nouvelle UX).
- Préserver la simplicité pédagogique : corrections minimales, ciblées, lisibles.
- Maintenir `npm run typecheck` au vert.

## 5. Contexte technique

### Sélection du mode de stockage

- Le mode est lu via `readStorageMode()` : [src/config/storageMode.ts](src/config/storageMode.ts)
- L’API route les articles vers une ressource selon le mode : [src/middlewares/api.ts](src/middlewares/api.ts)
- Les stores d’auth (users/sessions) sont sélectionnés via : [src/auth/storeSelector.ts](src/auth/storeSelector.ts)

### Ressource Articles

- Implémentation RAM : [src/middlewares/RAMResource.ts](src/middlewares/RAMResource.ts)
- Implémentation MariaDB : [src/middlewares/MariaDBResource.ts](src/middlewares/MariaDBResource.ts)
- Validation utilisée : [src/validators/validateNewArticle.ts](src/validators/validateNewArticle.ts)

### Auth et sessions

- Routes auth : [src/middlewares/auth.ts](src/middlewares/auth.ts)
- Middleware de protection : [src/middlewares/requireAuth.ts](src/middlewares/requireAuth.ts)
- Store sessions RAM : [src/auth/sessionStore.ts](src/auth/sessionStore.ts)
- Store sessions MariaDB : [src/auth/sessionStore.db.ts](src/auth/sessionStore.db.ts)

### Format d’erreur et statuts

- Helper d’erreur : [src/utils/apiError.ts](src/utils/apiError.ts)
- Contrat erreur : [docs/errors.md](docs/errors.md)
- Contrat statuts : [docs/http-statuses.md](docs/http-statuses.md)

## 6. Critères de validation

Checklist de succès (à vérifier en mode RAM puis en mode MariaDB) :

- `GET /api/health` renvoie `200` et un JSON cohérent.
- `POST /api/auth/register` :
  - `201` + `{id,email,displayName}` en succès
  - `400` + `VALIDATION_ERROR` + `details: string[]` si payload invalide
  - `409` + `EMAIL_ALREADY_EXISTS` si email déjà pris
- `POST /api/auth/login` :
  - `200` + `{id,email,displayName}` en succès + cookie de session
  - `400` + `VALIDATION_ERROR` + `details` si payload invalide
  - `401` + `INVALID_CREDENTIALS` si identifiants invalides
- `POST /api/auth/logout` : toujours `204` (y compris si déjà déconnecté)
- `GET /api/articles` et `GET /api/articles/:id` :
  - accessibles uniquement authentifié, sinon `401 UNAUTHENTICATED`
  - mêmes statuts et mêmes shapes de réponse en RAM et en MariaDB
- `POST /api/articles` : mêmes règles de validation, mêmes messages de validation (liste `details`) et même réponse `201`.
- `DELETE /api/articles/:id` : `204` même si l’ID n’existe pas (suppression idempotente), dans les deux modes.
- Aucune route ne renvoie `details` pour autre chose que `VALIDATION_ERROR`.

---

## Étapes recommandées (méthodiques)

1. **Établir une matrice de parité**

   - Lister toutes les routes exposées par [src/middlewares/api.ts](src/middlewares/api.ts)
   - Pour chaque route, lister les scénarios : succès, validation, non authentifié, introuvable, erreur interne
   - Fixer le contrat cible en s’appuyant sur [docs/http-statuses.md](docs/http-statuses.md) et [docs/errors.md](docs/errors.md)

2. **Comparer les comportements RAM vs MariaDB**

   - Articles : comparer [src/middlewares/RAMResource.ts](src/middlewares/RAMResource.ts) vs [src/middlewares/MariaDBResource.ts](src/middlewares/MariaDBResource.ts)
   - Auth/sessions : comparer stores RAM vs DB via [src/auth/storeSelector.ts](src/auth/storeSelector.ts)

3. **Corriger les divergences en priorisant : statuts → format d’erreur → validation → champs**

   - Harmoniser les validations : l’idéal est de n’avoir qu’une source de vérité (ex: `validateNewArticle`) et d’éviter des règles différentes entre modes.
   - Harmoniser les messages de validation : les `details` doivent être identiques (à ordre près, idéalement identiques aussi) pour un même payload.

4. **Vérifier les conditions de course (sessions en MariaDB)**

   - S’assurer qu’après `POST /api/auth/login`, une requête immédiatement suivante vers `/api/articles` est authentifiée de façon fiable.
   - Si l’implémentation DB écrit la session de façon asynchrone, éliminer toute fenêtre où `requireAuth` pourrait échouer alors que le cookie vient d’être posé.
   - Conserver la cohérence avec le comportement RAM (création de session immédiatement effective).

5. **Validation finale (manuel ou via scripts existants)**
   - Exécuter le typecheck.
   - Vérifier quelques scénarios HTTP (curl, REST client, navigateur) dans les deux modes.

---

## Cas limites à couvrir explicitement

- Payload non-objet JSON (ex: `null`, `[]`, chaîne) → `400 VALIDATION_ERROR` + `details`
- Tentative d’injection de champ `id` dans `POST /api/articles` → `400 VALIDATION_ERROR` + détail cohérent
- Types incorrects (ex: `price` string, `qty` float) : même verdict et mêmes `details` dans les deux modes
- Session expirée : même comportement (cookie potentiellement nettoyé, `401 UNAUTHENTICATED`)

---

## Règles de non-régression

- Ne pas modifier le périmètre fonctionnel (uniquement parité).
- Ne pas introduire d’incompatibilité de contrat HTTP non documentée.
- Ne pas ajouter d’endpoint utilisateur.
