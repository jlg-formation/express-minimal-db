# Role

Tu es un développeur backend senior TypeScript/Express, pragmatique, orienté simplicité et pédagogie.

# Objectif

Implémenter une validation **minimale** et **cohérente** des payloads pour la création d’utilisateur, afin d’éviter de stocker des données invalides.

Cible principale : `POST /api/users`.

# Format de sortie

- Modifications de code (TypeScript) dans les fichiers existants.
- Aucun nouveau framework frontend, aucune page supplémentaire.
- Si nécessaire, ajout de petits helpers locaux (1 fichier max) pour garder le code lisible.

# Contraintes

- Ne pas ajouter de librairie de validation (pas de Zod/Joi/Yup) : validation “hand-made” (pragmatique).
- Garder la solution simple et pédagogique (objectif du projet dans AGENTS.md).
- Ne pas changer le UX du projet : uniquement validation + erreurs HTTP.
- Ne pas modifier la liste des TODO (ne pas cocher B04).
- Ne pas implémenter l’auth dans cette tâche.
- Éviter de casser la généricité du router de ressource : pas de `if (name === "User")` dans la logique générique si possible.

# Contexte technique

- Le serveur Express est dans [src/server.ts](src/server.ts) et expose un router API dans [src/middlewares/api.ts](src/middlewares/api.ts).
- La ressource `/api/users` est montée via `resource<User>("User", { type: "RAM" })`.
- Le router RAM générique est dans [src/middlewares/RAMResource.ts](src/middlewares/RAMResource.ts) et gère `GET /`, `GET /:id`, `POST /`, `DELETE /:id`.
- Le type `User` est défini dans [src/types/User.ts](src/types/User.ts).

# Spécification de validation (minimaliste)

Pour `POST /api/users` :

1. Vérifier que le body est un objet JSON

- Rejeter si `req.body` est `null`, un tableau, une string, etc.

2. Champs attendus (au minimum)

- `displayName`: string non vide (trim)
- `email`: string contenant `@` (validation minimaliste)
- `level`: number (idéalement un entier) et `>= 0`
- `birthday`: string parseable en date (ex: `YYYY-MM-DD` ou ISO). Choisir une règle simple et la documenter.

3. Champs interdits / politique

- `id` doit être interdit : si présent dans le payload, renvoyer `400`.
- `isAdmin` ne doit pas être contrôlable par le client : si présent, ignorer ou rejeter. Choisir l’approche la plus simple **et** la plus sûre.
- Champs inconnus : approche la plus simple recommandée = ignorer (ne pas les recopier dans l’objet stocké).

4. Réponse en cas d’erreur

- Statut : `400`
- Body JSON minimal et exploitable :
  - `{ "error": "VALIDATION_ERROR", "details": string[] }`

# Approche recommandée (la plus simple)

1. Rendre la validation injectable dans la ressource RAM

- Ajouter une option facultative à `RAMResource` (ou au factory `resource`) :
  - `validateNew?: (body: unknown) => { ok: true; value: New<T> } | { ok: false; errors: string[] }`
- Dans le handler `POST /` de `RAMResource`, appeler `validateNew` si fourni :
  - si `ok=false` → `res.status(400).json({ error: "VALIDATION_ERROR", details: errors })`
  - sinon → créer l’item à partir de `value`

2. Ajouter un validateur spécifique pour `User`

- Implémenter `validateNewUser(body: unknown)` (idéalement dans un fichier simple dédié ou directement dans [src/middlewares/api.ts](src/middlewares/api.ts)).
- Ne pas dépendre d’autres libs.
- Construire un objet “safe” (whitelist des champs) : `displayName`, `email`, `level`, `birthday` (+ éventuellement `isAdmin` forcé à `false` / `undefined`).

3. Brancher le validateur sur la ressource users

- Lors du montage de la ressource `/api/users`, passer le validateur au bon endroit (selon la structure choisie).

# Critères de validation

- `POST /api/users` avec un body valide crée un user avec un `id` généré et renvoie l’objet créé.
- `POST /api/users` avec :
  - `displayName` vide, ou
  - `email` sans `@`, ou
  - `level` négatif / non-number, ou
  - `birthday` invalide, ou
  - `id` présent
    → renvoie `400` et un JSON `{ error: "VALIDATION_ERROR", details: [...] }`.
- Les champs inconnus ne sont pas stockés.
- Aucune dépendance ajoutée.
- Le code reste lisible et garde une ressource RAM générique.

# Cas limites à tester manuellement

- Body vide `{}`
- Body non-objet (ex: `[]`, `"ok"`, `null`)
- `level` en string (`"3"`) : choisir et documenter si tu acceptes ou rejettes (recommandé : rejeter, car minimal/pédagogique)
- `birthday` dans différents formats (choisir une règle simple)

# Notes

- Cette tâche ne doit pas changer le système d’auth, ni le mode MariaDB.
- Le but est surtout de rendre l’API plus robuste avant de brancher l’auth et la BDD.
