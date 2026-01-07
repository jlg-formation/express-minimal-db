# P02 — Ne pas exposer la liste des utilisateurs

## 1. Role

Vous êtes un ingénieur TypeScript/Express senior, orienté sécurité applicative et conception d’API minimalistes. Vous savez auditer des routes, éviter les fuites d’informations, et maintenir une cohérence stricte entre exigences fonctionnelles, documentation et code.

## 2. Objectif

Garantir que l’application **n’expose jamais la liste des utilisateurs**.

Concrètement :

- Il ne doit exister **aucun endpoint** de type `GET /api/users` (ni variante) qui renvoie l’ensemble des comptes.
- Aucune route ne doit renvoyer « tous les utilisateurs » (même indirectement via une ressource générique ou un routeur factorisé).
- Le frontend statique ne doit pas tenter d’appeler une route de liste des utilisateurs.
- La documentation et les artefacts de projet ne doivent pas encourager la création d’un tel endpoint.

## 3. Format de sortie

Produire uniquement des modifications dans le dépôt (sans exécuter de déploiement) :

- Code backend (si nécessaire) : suppression/neutralisation de toute route qui exposerait la liste des utilisateurs.
- Frontend (si nécessaire) : suppression de tout appel à une route de type `/api/users`.
- Documentation : alignement de `TODO.md`, `README.md` et `AGENTS.md` avec la règle « pas de liste d’utilisateurs ».

Livrables attendus :

- Fichiers modifiés dans `src/` si une exposition existe.
- Fichiers modifiés dans `public/` si un appel existe.
- Fichiers modifiés dans `README.md`, `TODO.md`, `AGENTS.md` si des mentions contredisent la règle.

## 4. Contraintes

- Ne pas ajouter de nouvelles pages, composants, ni UX supplémentaire.
- Ne pas introduire d’endpoint « utilitaire » qui exposerait les comptes (même protégé par session).
- Ne pas renvoyer de données sensibles de comptes (ex. `passwordHash`, `passwordSalt`) dans les réponses HTTP.
- Respecter l’architecture existante (Express + middlewares + routeurs) et le style du code.
- Ne pas cocher de case dans `TODO.md` (seul l’utilisateur valide la tâche).
- Rester en français académique.

## 5. Contexte technique

### Exigence produit (source)

- Voir `AGENTS.md` : « La liste des utilisateurs ne doit pas être exposée par l’API (aucun endpoint de type `GET /api/users`). »
- La ressource réellement exposée et protégée est `articles`.

### Points d’entrée et routeurs

- Point d’entrée serveur : `src/server.ts` (monte le routeur API sous `/api`).
- Routeur API : `src/middlewares/api.ts` (monte `health`, `auth`, et `articles`).
- Auth : `src/middlewares/auth.ts` (routes `register`, `login`, `logout`).
- Protection session : `src/middlewares/requireAuth.ts`.

### Stockage utilisateurs (à auditer pour éviter toute fuite)

- RAM : `src/auth/userStore.ts` (création + lookup par email/id ; ne doit pas ajouter de fonction « list » exposée).
- MariaDB : `src/auth/userStore.db.ts` (requêtes SQL ; vérifier qu’aucun `SELECT * FROM users` n’est ajouté côté API).

### Ressources génériques (risque d’exposition indirecte)

- Routeur ressource : `src/middlewares/resource.ts` et implémentations `src/middlewares/RAMResource.ts`, `src/middlewares/MariaDBResource.ts`.
  - Vérifier qu’aucune ressource `User` n’est montée par erreur (ex. `app.use("/users", resource<User>(...))`).

## 6. Critères de validation

Checklist de succès (à respecter strictement) :

- L’API ne contient aucune route `GET /api/users`.
- Aucune route ne renvoie une collection de comptes utilisateurs (même sous un autre chemin).
- Les seules routes liées aux utilisateurs restent celles nécessaires à l’authentification (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`) et elles ne renvoient jamais `passwordHash` / `passwordSalt`.
- Le frontend n’appelle pas `/api/users`.
- La documentation ne demande plus d’exposer la liste des utilisateurs.

Validation pratique recommandée (manuelle ou via recherche) :

- Rechercher dans le dépôt : `"/api/users"`, `"/users"` monté sous `/api`, ou des fonctions type `listUsers`, `getUsers`.
- Tester rapidement :
  - `GET /api/users` doit répondre `404` (ou équivalent « route inexistante ») et ne jamais répondre `200`.
  - Après login, aucune route « users » ne doit apparaître, et `articles` reste protégé par session.

## Étapes proposées (méthodiques)

1. Audit des routes : inspecter `src/middlewares/api.ts`, `src/middlewares/auth.ts`, et `src/server.ts` pour vérifier la surface HTTP réellement exposée.
2. Audit des routeurs de ressources : vérifier que `resource.ts` n’est pas utilisé pour monter une ressource `User`.
3. Audit frontend : vérifier `public/app.js` pour s’assurer qu’aucun fetch n’est fait vers `/api/users`.
4. Audit documentation : aligner `README.md`, `TODO.md`, `AGENTS.md` (et, si pertinent, corriger les documents d’archives qui pousseraient à implémenter `/api/users`).
5. Vérification finale : recherche globale + test HTTP minimal (au besoin) pour confirmer l’absence d’exposition.

## Cas limites à considérer

- « Ne pas exposer la liste » n’interdit pas de renvoyer _le compte courant_ dans une réponse d’authentification (ex. après `login`), mais impose de ne jamais fournir une collection complète.
- Les logs ne doivent pas imprimer accidentellement des structures contenant des secrets.
- En mode MariaDB, s’assurer qu’aucun endpoint ne fait un `SELECT` non filtré sur `users`.
