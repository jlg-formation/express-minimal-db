# Role

Tu es un développeur backend TypeScript/Express pragmatique, orienté simplicité et pédagogie.

# Objectif

Ajouter un endpoint de santé simple `GET /api/health` qui permet :

- de vérifier que le serveur répond
- d’indiquer le mode de stockage actif (au minimum `RAM` aujourd’hui)

L’endpoint doit être stable, lisible, et facile à vérifier manuellement.

# Format de sortie

- Modifications TypeScript dans les fichiers existants.
- Éventuellement un petit helper de config (1 fichier max) si nécessaire.
- Aucun changement du frontend requis.

# Contraintes

- Rester minimal (pas de métriques avancées, pas de dépendances).
- Ne pas implémenter le mode MariaDB dans cette tâche.
- Ne pas modifier le contenu de `TODO.md` (ne pas cocher B05).
- Garder l’API cohérente : réponse JSON, statut HTTP approprié.

# Contexte technique

- Le serveur expose un router API monté sur `/api` dans [src/server.ts](src/server.ts).
- Les routes API sont définies dans [src/middlewares/api.ts](src/middlewares/api.ts).
- Le projet vise à supporter un mode `RAM` et un mode `MariaDB` (voir AGENTS.md).
- Note (archive) : aucune route de type `GET /api/users` ne doit exister ; la ressource protégée exposée par l’API est `articles`.

# Spécification

Implémenter :

- `GET /api/health`
  - Statut: `200`
  - Réponse JSON (exemple) :
    - `{ "status": "ok", "storageMode": "RAM" }`

Notes :

- `storageMode` doit refléter le mode réellement utilisé.
  - Dans l’état actuel du projet, c’est acceptable d’être **explicitement** `"RAM"` tant que S01 (config `STORAGE_MODE`) n’existe pas.
  - Si une variable d’environnement existe déjà dans le projet (ou est introduite très simplement), elle peut être utilisée.

# Étapes (recommandées)

1. Ajouter une route `GET /health` dans le router API

- Dans [src/middlewares/api.ts](src/middlewares/api.ts), ajouter `app.get("/health", ...)`.

2. Déterminer le mode de stockage

- Option la plus simple (acceptable tant que S01 n’est pas fait) : renvoyer `storageMode: "RAM"`.
- Option légèrement plus structurée : lire `process.env.STORAGE_MODE` (si défini), sinon fallback `"RAM"`.
  - Ne pas implémenter de logique MariaDB ici.

3. Vérification

- Vérifier manuellement `http://localhost:3000/api/health` en local.

# Critères de validation

- `GET /api/health` renvoie `200`.
- La réponse est du JSON avec au moins :
  - `status: "ok"`
  - `storageMode: "RAM"` (ou la valeur de `STORAGE_MODE` si vous choisissez ce fallback simple)
- Aucun impact sur les autres routes.
- Aucune dépendance ajoutée.
