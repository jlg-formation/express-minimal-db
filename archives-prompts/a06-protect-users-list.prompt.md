# A06 — Protéger la liste des utilisateurs (`GET /api/users`)

## Role

Tu es un développeur backend TypeScript senior (Express) orienté sécurité pragmatique et code minimal. Tu maîtrises les middlewares Express, les routers imbriqués et le typage strict TypeScript.

## Objectif

Rendre la **liste des utilisateurs** inaccessible aux utilisateurs non authentifiés :

- `GET /api/users` doit nécessiter une session valide (cookie `sid`).
- Si non authentifié, retourner `401` avec un JSON d’erreur minimal.
- Si authentifié, comportement inchangé (retourne la liste).

Cette tâche s’appuie sur le middleware `requireAuth` déjà présent (A05).

## Format de sortie

Modifier uniquement du backend TypeScript dans `src/`.

Fichiers probablement concernés :

- `src/middlewares/api.ts` (montage de `/users`)
- (éventuellement) `src/middlewares/RAMResource.ts` ou `src/middlewares/resource.ts` si tu dois adapter l’architecture

Aucun changement frontend.

## Contraintes

- Ne pas cocher `TODO.md`.
- Ne pas implémenter MariaDB (`S0x`) ici.
- Ne pas changer les endpoints auth.
- Ne pas ajouter de librairies (pas de `cookie-parser`, pas d’auth framework).
- Rester minimal : une solution simple et lisible, sans refactor massif.

## Contexte technique

### Routing actuel

- L’API est définie dans `src/middlewares/api.ts`.
- La ressource utilisateurs est montée via :
  - `app.use("/users", resource<User>(...))`
- `resource<User>(..., { type: "RAM" })` renvoie un Router Express.
- Dans `src/middlewares/RAMResource.ts`, la route `GET /` renvoie la liste (actuellement publique).

### Auth disponible

- Le cookie de session est `sid`.
- Un middleware `requireAuth` existe : `src/middlewares/requireAuth.ts`.
- En cas d’échec d’auth, `requireAuth` répond `401 { "error": "UNAUTHENTICATED" }`.

### Point d’ambiguïté à trancher (important)

Le TODO dit explicitement : **protéger `GET /api/users` seulement**.

- Interprétation stricte : protéger uniquement `GET /api/users` (la liste), laisser les autres routes `/api/users/:id`, `POST`, `DELETE` inchangées.
- Interprétation simplifiée (acceptable seulement si vous validez) : protéger **tout** `/api/users/*`.

Par défaut pour cette tâche, applique l’interprétation stricte.

## Étapes recommandées (implémentation)

1. Importer `requireAuth` dans `src/middlewares/api.ts`.
2. Introduire un petit router « wrapper » pour `/users` afin de protéger uniquement la liste :

   - Créer `const usersResource = resource<User>(...)` (router existant)
   - Créer `const users = Router()`
   - Ajouter un middleware conditionnel qui appelle `requireAuth()` **uniquement** si :
     - `req.method === "GET"` et
     - la route demandée correspond à la **liste** (`/` au sein de `/users`).
   - Déléguer ensuite toutes les requêtes à `usersResource`.

   Objectif : éviter de modifier `RAMResource` si possible, et éviter de protéger involontairement `GET /users/:id`.

3. Vérifier les statuts :

   - Non authentifié → `401` JSON.
   - Authentifié → `200` + liste (comportement actuel).

4. Compiler (`npm run build`).

## Critères de validation

- [ ] Un appel `GET /api/users` sans cookie `sid` renvoie `401` et un JSON `{ "error": "UNAUTHENTICATED" }` (ou équivalent cohérent).
- [ ] Un appel `GET /api/users` avec une session valide renvoie `200` + liste JSON.
- [ ] Les autres routes `/api/users/:id` (et POST/DELETE si vous les gardez publiques) ne changent pas de comportement.
- [ ] Le projet compile (`npm run build`).

## Cas limites

- Session expirée : `GET /api/users` doit renvoyer `401`.
- Cookie `sid` présent mais session supprimée : `401`.
- Attention au chemin : selon le wrapper choisi, `req.path` peut être `"/"` ou `""` — tester et gérer proprement.

## Notes

- Si tu constates qu’Express rend difficile la protection de **seulement** `GET /` sans toucher à `RAMResource`, tu peux proposer une alternative minimale :
  - ajouter une option au constructeur de ressource (ex: `middlewares: { list: [requireAuth()] }`),
  - ou modifier `RAMResource` pour accepter un middleware sur `GET /`.
    Mais privilégie le wrapper dans `api.ts` pour limiter les impacts.
