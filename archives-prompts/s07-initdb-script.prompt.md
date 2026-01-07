# S07 — Ajouter un script `npm run initdb` pour initialiser MariaDB (tables `users`, `sessions`, `articles`)

## 1) Role

Vous êtes un ingénieur logiciel senior TypeScript/Node.js, spécialisé dans les scripts d’initialisation de bases de données (MariaDB), l’architecture Express minimale et la robustesse opérationnelle (idempotence, logs explicites, exit codes).

## 2) Objectif

Ajouter un script exécutable via `npm run initdb` qui initialise la base MariaDB configurée par variables d’environnement, en créant (si nécessaire) les tables :

- `users`
- `sessions`
- `articles`

Le script doit être **idempotent** (réexécutable sans casser un état existant) et produire des sorties console claires.

## 3) Format de sortie

Produire (ou modifier) uniquement les éléments nécessaires.

- Créer un script TypeScript :

  - Recommandé : `src/scripts/initdb.ts`

- Ajouter un script npm :

  - `package.json` : `"initdb": "tsx src/scripts/initdb.ts"`

- Optionnel (recommandé si cela clarifie la maintenance sans complexifier) :
  - un fichier SQL de référence (ex: `docs/initdb.sql` ou `sql/initdb.sql`) contenant les `CREATE TABLE ...` utilisés par le script, afin de rendre le schéma visible et diffusable.

## 4) Contraintes

- Ne pas modifier `TODO.md` (ne pas cocher la tâche).
- Ne pas ajouter de routes HTTP ni de pages frontend.
- Ne pas introduire un framework de migration.
- Le script doit être minimal, pédagogique et pragmatique (voir `AGENTS.md`).
- Éviter les dépendances supplémentaires ; utiliser en priorité ce qui existe déjà.
  - L’accès à MariaDB est déjà possible via la dépendance `mariadb` et le module `src/config/db.ts`.
- Requêtes SQL **paramétrées** lorsque des valeurs proviennent de l’utilisateur (pour l’initialisation DDL, il n’y a normalement pas de valeurs dynamiques).
- Le script doit se terminer proprement (fermeture des connexions/pool) et retourner un code de sortie adapté.
- Français académique (pas de français inclusif).

## 5) Contexte technique

### Configuration MariaDB

- Variables d’environnement documentées : `.env.example` et `README.md` :
  - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Module déjà présent : `src/config/db.ts`
  - `readMariaDbConfig()` et `getMariaDbPool()`

### Données attendues par le code

- Utilisateurs (RAM) : `src/auth/userStore.ts`
  - Champs : `id`, `email`, `displayName`, `passwordSalt`, `passwordHash`, `createdAt`.
  - Email doit être unique (le store RAM empêche les doublons).
- Sessions (RAM) : `src/auth/sessionStore.ts`
  - Champs : `sessionId`, `userId`, `expiresAt?`.
- Articles : `src/types/Article.ts`
  - Champs : `id`, `name`, `price`, `qty`.
- La ressource MariaDB articles utilise la table `articles` (voir `src/middlewares/MariaDBResource.ts`).

### Note importante sur `.env`

Le projet lit `process.env` directement. À ce stade, il n’y a pas de chargement automatique de fichier `.env` (pas de dépendance `dotenv`). Le script `initdb` doit donc :

- soit assumer que l’environnement est déjà fourni par le shell/CI (recommandé pour rester minimal),
- soit (optionnel) charger `.env` de manière explicite, en restant cohérent avec le reste du projet (si vous décidez d’ajouter `dotenv`, documentez ce choix et limitez le périmètre).

## 6) Spécification (schéma minimal)

Le script doit créer (au minimum) les tables suivantes.

### 6.1 Table `users`

Recommandation minimale (types à adapter si nécessaire) :

- `id` : `VARCHAR(36)` (UUID), clé primaire
- `email` : `VARCHAR(255)` non nul, unique
- `displayName` : `VARCHAR(255)` non nul
- `passwordSalt` : `VARCHAR(255)` non nul (base64)
- `passwordHash` : `VARCHAR(255)` non nul (base64)
- `createdAt` : `BIGINT` non nul (epoch ms)

### 6.2 Table `sessions`

- `sessionId` : `VARCHAR(36)` (UUID), clé primaire
- `userId` : `VARCHAR(36)` non nul (référence logique vers `users.id`)
- `expiresAt` : `BIGINT` nullable (epoch ms)

Optionnel (si vous le jugez utile et sans complexifier) :

- index sur `userId`
- contrainte de clé étrangère `FOREIGN KEY (userId) REFERENCES users(id)` (InnoDB), en explicitant le comportement ON DELETE.

### 6.3 Table `articles`

Alignée sur `src/types/Article.ts` et l’implémentation MariaDB existante :

- `id` : `VARCHAR(36)` (UUID), clé primaire
- `name` : `VARCHAR(255)` non nul
- `price` : `DOUBLE` non nul
- `qty` : `INT` non nul

## 7) Comportement attendu du script

- Crée la base de données si nécessaire (recommandé) :
  - `CREATE DATABASE IF NOT EXISTS <DB_NAME>`
  - puis création des tables dans cette base.
- Crée les tables de manière idempotente : `CREATE TABLE IF NOT EXISTS ...`.
- Ne supprime pas de tables, ne tronque pas de données.
- En cas de succès :
  - afficher un résumé (ex : « OK: users, sessions, articles »)
  - exit code `0`.
- En cas d’échec :
  - afficher une erreur claire
  - exit code `1`.
- Ferme les connexions/pool (`pool.end()` ou connexion `.end()` selon l’API utilisée).

## 8) Étapes recommandées

1. Ajouter la commande npm.

   - Ajouter `initdb` dans `package.json` en s’appuyant sur `tsx` (déjà présent pour le dev).

2. Écrire `src/scripts/initdb.ts`.

   - Lire la configuration MariaDB (réutiliser `readMariaDbConfig` si pertinent).
   - Se connecter sans base (si vous créez la base) puis se reconnecter avec `database=DB_NAME`.
   - Exécuter les requêtes DDL dans un ordre cohérent : `users` → `sessions` → `articles`.

3. Rendre le script robuste.

   - Gestion d’erreur : `try/catch` + `process.exitCode = 1`.
   - Fermeture du pool en `finally`.

4. Vérifier rapidement.
   - `npm run initdb` doit fonctionner deux fois de suite sans erreur.

## 9) Critères de validation

- [ ] `npm run initdb` existe et exécute un script TypeScript.
- [ ] La base MariaDB cible contient (après exécution) les tables `users`, `sessions`, `articles`.
- [ ] Le script est idempotent : 2 exécutions consécutives donnent un succès.
- [ ] Les champs nécessaires au code sont présents et typés de manière raisonnable (UUID en `VARCHAR(36)`, timestamps en `BIGINT`).
- [ ] La contrainte d’unicité sur `users.email` est en place.
- [ ] Le script ferme proprement les connexions et retourne un code de sortie approprié.
- [ ] `npm run typecheck` passe.

## 10) Exemples (manuel)

- Lancer avec variables d’environnement fournies par le shell (exemple conceptuel) :
  - définir `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
  - exécuter `npm run initdb`

Si vous choisissez d’ajouter un chargement `.env`, documentez précisément :

- où le chargement a lieu (script seul vs serveur aussi),
- les implications sur `dev`, `preview` et l’environnement de production.
