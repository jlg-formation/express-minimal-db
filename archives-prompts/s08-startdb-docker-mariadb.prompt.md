# S08 — Ajouter un script `npm run startdb` pour démarrer MariaDB via Docker (erreurs ergonomiques)

## 1) Role

Vous êtes un ingénieur logiciel senior TypeScript/Node.js orienté DX, spécialisé dans l’automatisation locale via Docker, et la conception de scripts robustes (messages d’erreur pédagogiques, exit codes, idempotence).

## 2) Objectif

Ajouter un script `npm run startdb` qui démarre une base MariaDB dans un conteneur Docker pour le projet.

Le script doit :

- démarrer MariaDB de manière reproductible (même configuration à chaque lancement) ;
- être idempotent (si le conteneur existe déjà, ne pas échouer inutilement) ;
- produire une **gestion d’erreur ergonomique** (diagnostics clairs, actions recommandées) ;
- aligner les paramètres MariaDB (host/port/user/password/db) sur les variables d’environnement déjà documentées.

## 3) Format de sortie

Produire (ou modifier) uniquement les éléments nécessaires.

- Ajouter un script npm :

  - `package.json` : `"startdb": "..."`

- Choisir l’une des implémentations suivantes (préférer la plus simple et la plus pédagogique) :

  **Option A (recommandée) — Docker Compose**

  - Ajouter `docker-compose.yml` (ou `compose.yaml`) à la racine.
  - Script : `npm run startdb` exécute `docker compose up -d`.

  **Option B — Script Node/TS pilotant `docker`**

  - Ajouter un script : `src/scripts/startdb.ts` (ou `scripts/startdb.mjs`).
  - Script : `npm run startdb` appelle `docker`/`docker compose` via `child_process`.

- Optionnel (uniquement si cela améliore l’ergonomie sans élargir le périmètre) :
  - ajouter `npm run stopdb` (arrêt du conteneur) **uniquement** si cela simplifie la gestion des erreurs et reste minimal.

## 4) Contraintes

- Ne pas modifier `TODO.md` (ne pas cocher la tâche).
- Ne pas ajouter de routes HTTP, ni de logique applicative serveur.
- Ne pas introduire d’orchestrateur complexe : rester minimal.
- Ne pas rendre l’application dépendante de Docker pour fonctionner en mode RAM.
- Ne pas changer la convention des variables d’environnement existantes (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
- Ne pas ajouter de nouveaux paramètres “fantaisie” : rester aligné avec `.env.example` et `README.md`.
- Les messages d’erreur doivent être clairs et actionnables (ex : Docker absent, daemon non démarré, port déjà pris).
- Français académique (voir `AGENTS.md`).

## 5) Contexte technique

- Variables MariaDB existantes : `.env.example` et `README.md` :
  - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Le projet a déjà :
  - un client `mariadb` côté Node,
  - un script `npm run initdb` (création de tables) : `src/scripts/initdb.ts`.

Implication : `startdb` doit démarrer MariaDB ; l’initialisation de schéma reste du ressort de `initdb`.

## 6) Spécification recommandée (Docker)

### 6.1 Image et version

- Utiliser une image officielle MariaDB (ex : `mariadb:10.6` ou une version proche) afin d’être cohérent avec le `README.md`.

### 6.2 Nom de conteneur et ports

- Choisir un nom stable (ex : `express-minimal-db-mariadb`).
- Publier le port conteneur `3306` sur `DB_PORT` côté hôte.
  - En cas de conflit de port : message d’erreur explicite indiquant comment changer `DB_PORT`.

### 6.3 Variables d’environnement du conteneur

Mapper les variables du projet vers l’image MariaDB :

- `DB_NAME` → `MARIADB_DATABASE`
- `DB_USER`/`DB_PASSWORD` → `MARIADB_USER`/`MARIADB_PASSWORD` (si vous créez un utilisateur non-root)
- Si vous gardez l’utilisateur `root` : définir `MARIADB_ROOT_PASSWORD` (par exemple à partir de `DB_PASSWORD`, ou une variable dédiée si vous la jugez nécessaire ; si vous introduisez une variable dédiée, justifiez-la et documentez-la).

### 6.4 Persistance

- Utiliser un volume Docker nommé (ex : `express-minimal-db-mariadb-data`) pour persister les données entre redémarrages.

## 7) Gestion d’erreurs (exigence clé)

Le script `startdb` doit détecter et expliquer clairement au moins les cas suivants :

- `docker` n’est pas installé (commande introuvable).
- Docker Desktop / daemon Docker n’est pas démarré.
- Le conteneur existe déjà mais est arrêté (le redémarrer).
- Le conteneur existe déjà et est en cours d’exécution (succès silencieux ou message « déjà démarré »).
- Le port `DB_PORT` est déjà utilisé.

Pour chaque cas, fournir :

- un message d’erreur court,
- une suggestion d’action (ex : “Démarrez Docker Desktop”, “Changer DB_PORT”, “Supprimer le conteneur X si vous souhaitez repartir à zéro”).

## 8) Étapes recommandées

1. Décider Compose vs script Node.

   - Compose est souvent plus simple et plus lisible pour un projet pédagogique.

2. Implémenter `npm run startdb`.

   - Lancer le conteneur en arrière-plan.
   - Attendre que la base soit prête (optionnel mais recommandé) :
     - soit via `healthcheck` Compose,
     - soit via une boucle courte de tentative de connexion (si vous optez pour le script Node).

3. Vérifier l’intégration avec `initdb`.

   - Après `npm run startdb`, `npm run initdb` doit pouvoir s’exécuter avec les mêmes variables `DB_*`.

4. Documenter minimalement.
   - Ajouter une courte section dans `README.md` (si cela reste strictement nécessaire) expliquant :
     - `npm run startdb`
     - puis `npm run initdb`

## 9) Critères de validation

- [ ] `npm run startdb` existe.
- [ ] Le conteneur MariaDB démarre et écoute sur `DB_PORT`.
- [ ] Relancer `npm run startdb` ne casse rien (idempotence).
- [ ] Les erreurs courantes (Docker absent/arrêté, port occupé) produisent des messages compréhensibles et actionnables.
- [ ] `npm run initdb` fonctionne après `npm run startdb` (avec les mêmes `DB_*`).
- [ ] `npm run typecheck` passe.
