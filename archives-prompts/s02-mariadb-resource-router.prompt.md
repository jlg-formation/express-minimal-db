# S02 — Implémenter `resource(..., { type: "MariaDB" })` dans le router de ressource

## 1) Role

Vous êtes un ingénieur logiciel senior TypeScript/Node.js, spécialisé dans Express minimaliste, la conception d’API REST cohérentes, et l’accès MariaDB via un client SQL léger (pool + requêtes paramétrées). Vous privilégiez la simplicité, la robustesse, et la parité de comportement entre implémentations.

## 2) Objectif

Rendre opérationnel le mode `STORAGE_MODE=MARIADB` pour la ressource **articles**, en implémentant la branche `resource(..., { type: "MariaDB" })` (actuellement non implémentée).

Le résultat attendu est :

- la fonction `resource(...)` retourne un `Router` Express fonctionnel en mode MariaDB ;
- `/api/articles` (protégé par `requireAuth`) fonctionne en lecture/écriture/suppression en s’appuyant sur MariaDB ;
- le comportement HTTP (statuts, format d’erreur, validation) reste aligné avec l’implémentation RAM.

## 3) Format de sortie

Produire uniquement les éléments nécessaires pour supporter `type: "MariaDB"`.

- Modifier :

  - `src/middlewares/resource.ts` : implémenter la branche `{ type: "MariaDB" }`.
  - `src/middlewares/api.ts` : supprimer l’arrêt volontaire en mode `MARIADB` et choisir le type de ressource en fonction de `readStorageMode()`.

- Créer (recommandé) :

  - `src/middlewares/MariaDBResource.ts` : implémentation Express de la ressource CRUD basée sur MariaDB (équivalent fonctionnel de `RAMResource.ts`).
  - (optionnel, minimal) `src/config/db.ts` : lecture typée des variables d’environnement MariaDB si cela évite de dupliquer du parsing (sans « centralisation complète », qui relève plutôt de S05).

- Modifier les dépendances :
  - `package.json` : ajouter un client MariaDB (ex: `mariadb`) et, si nécessaire, ses types.

## 4) Contraintes

- Ne pas implémenter la persistance MariaDB de l’authentification (tables `users` et `sessions`) : cela relève de `S03`.
- Ne pas implémenter une stratégie de migration/amorçage automatique complète : cela relève de `S04`.
- Ne pas ajouter de nouvelles routes ni de nouveaux écrans.
- Conserver la philosophie du projet : minimal, pédagogique, pragmatique.
- Utiliser des requêtes paramétrées (pas de concaténation de SQL avec des valeurs utilisateur).
- Respecter les conventions d’erreur existantes via `sendError(...)` (codes, statuts, éventuel champ `details`).
- TypeScript strict : pas de `any`.
- Ne pas modifier `TODO.md` (ne pas cocher la tâche).
- Français académique (voir `AGENTS.md`).

## 5) Contexte technique

### État actuel

- La fabrique `resource(...)` est définie dans `src/middlewares/resource.ts`.
  - Elle supporte le type `{ type: "MariaDB" }` dans le typage, mais jette une exception pour tout ce qui n’est pas `RAM`.
- La ressource articles est montée dans `src/middlewares/api.ts` via :
  - `resource<Article>("Article", { type: "RAM" }, { validateNew: validateNewArticle })`
  - puis `app.use("/articles", requireAuth(), articleResource)`.
- Le format d’erreur JSON est centralisé par `sendError` dans `src/utils/apiError.ts`.
- Référence statuts : `docs/http-statuses.md`.

### API cible à préserver (parité)

Aligner strictement le comportement MariaDB sur l’existant RAM (`src/middlewares/RAMResource.ts`) :

- `GET /api/articles` → `200` + liste JSON
- `GET /api/articles/:id` → `200` + item ; sinon `404` avec `{ error: "NOT_FOUND" }`
- `POST /api/articles` → `201` + item créé (avec `id`) ; sinon `400` avec `{ error: "VALIDATION_ERROR", details: [...] }`
- `DELETE /api/articles/:id` → `204` (choix idempotent : `204` même si l’ID est inexistant, voir `docs/http-statuses.md`)

### Variables d’environnement disponibles

Le projet documente déjà les variables MariaDB dans `.env.example` et `README.md` :

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `STORAGE_MODE=MARIADB`

## 6) Spécification technique recommandée (MariaDB)

### 6.1 Schéma minimal pour la ressource articles

Vous devez définir une table MariaDB minimale pour stocker les articles.

- Table recommandée : `articles`
- Colonnes minimales (alignées sur `src/types/Article.ts`) :
  - `id` (VARCHAR(36), PRIMARY KEY)
  - `name` (VARCHAR(255), NOT NULL)
  - `price` (DOUBLE NOT NULL)
  - `qty` (INT NOT NULL)

Important :

- Ne pas ajouter ici les tables `users`/`sessions` (S03).
- Ne pas mettre en place de migration « sophistiquée » ; si vous fournissez un SQL, qu’il reste minimal (ex: dans un fichier `.sql` ou dans un bloc README) et clairement présenté comme provisoire en attendant S04.

### 6.2 Connexion MariaDB

- Utiliser un pool de connexions.
- Lire la configuration depuis les variables d’environnement.
- Valeurs par défaut : possibles (comme dans `README.md`), mais ne pas masquer une configuration incohérente.

### 6.3 Conversion des types

- MariaDB peut renvoyer des nombres sous forme de `string` selon les types/driver.
- Garantir que la réponse JSON respecte `Article` : `price` et `qty` sont des `number`.

## 7) Étapes recommandées

1. Ajouter la dépendance MariaDB.

   - Exemple : `npm install mariadb`.
   - Vérifier si le package expose déjà ses types. Si non, ajouter les types nécessaires.

2. Créer `src/middlewares/MariaDBResource.ts`.

   - API similaire à `RAMResource(name, options)`.
   - Routes : `GET /`, `GET /:id`, `POST /`, `DELETE /:id`.
   - Utiliser `sendError` pour les erreurs (400/404/500).
   - `POST /` :
     - appliquer `validateNew` si fournie ;
     - générer un `id` (UUID) côté serveur ;
     - insérer en base ;
     - renvoyer `201` + item.

3. Implémenter la branche MariaDB dans `src/middlewares/resource.ts`.

   - `RAM` → comportement inchangé.
   - `MariaDB` → retourner `MariaDBResource<T>(...)`.
   - `File` → peut rester non implémenté (erreur explicite).

4. Modifier `src/middlewares/api.ts`.

   - Retirer l’exception qui interdit `STORAGE_MODE=MARIADB`.
   - Construire `articleResource` en choisissant :
     - `RAM` → `{ type: "RAM" }`
     - `MARIADB` → `{ type: "MariaDB" }`

5. Vérifier la parité de comportement.

   - Comparer statuts + payloads entre `RAMResource` et `MariaDBResource`.
   - S’assurer que `DELETE` reste idempotent (`204` même si ID inexistant).

6. Valider le typage.
   - `npm run typecheck` doit passer.

## 8) Critères de validation

- [ ] `resource(..., { type: "MariaDB" })` ne jette plus « not implemented » et retourne un `Router`.
- [ ] `STORAGE_MODE=MARIADB` ne provoque plus d’erreur au démarrage dans `src/middlewares/api.ts`.
- [ ] Avec MariaDB opérationnelle et la table `articles` présente :
  - [ ] `GET /api/articles` renvoie `200` + tableau JSON.
  - [ ] `POST /api/articles` valide le body comme en RAM (`validateNewArticle`) et renvoie `201` avec `{ id, name, price, qty }`.
  - [ ] `GET /api/articles/:id` renvoie `404` + `{ error: "NOT_FOUND" }` si introuvable.
  - [ ] `DELETE /api/articles/:id` renvoie `204` (y compris si l’ID est inexistant).
- [ ] En cas de body invalide, la réponse est `400` + `{ error: "VALIDATION_ERROR", details: [...] }`.
- [ ] Les requêtes SQL sont paramétrées.
- [ ] `npm run typecheck` passe.
- [ ] Aucune modification de `TODO.md`.
