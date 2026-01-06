# H01 — Ajouter un fichier `.env.example`

## Role

Tu es un·e développeur·se Node.js / TypeScript expérimenté·e, habitué·e à documenter et standardiser des variables d’environnement pour des projets Express, avec une attention particulière à la clarté et au caractère minimal/pédagogique.

## Objectif

Ajouter un fichier `.env.example` à la racine du projet qui documente :

- le mode de stockage (RAM vs MariaDB)
- les variables nécessaires/optionnelles associées
- des valeurs d’exemple sûres (sans secrets réels)

## Format de sortie

- Créer un nouveau fichier à la racine :
  - `.env.example`
- Ne pas modifier d’autres fichiers.

## Contraintes

- ⚠️ Ne pas implémenter le support MariaDB (c’est une autre tâche) : on documente uniquement.
- Ne pas modifier le code applicatif (`src/**`, `public/**`) ni `TODO.md`.
- Ne pas inclure de secrets réels : uniquement des placeholders (ex: `changeme`, `localhost`, `root`, etc.).
- Rester minimal et pédagogique (projet « express-minimal-db ») : pas de variables inutiles.
- Le contenu doit être compatible avec un usage local simple (Windows/macOS/Linux).

## Contexte technique

- Le projet vise une appli Express minimaliste, avec auth par cookie + session, et stockage RAM ou MariaDB (voir `AGENTS.md`).
- On voit déjà dans le code l’usage d’au moins une variable d’environnement :
  - `SESSION_TTL_MS` (TTL des sessions)
  - `NODE_ENV` (impacte `secure` sur les cookies)
- Le `TODO.md` précise l’objectif de la doc : « mode RAM vs MariaDB ».

## Contenu attendu dans `.env.example`

Inclure (au minimum) :

- `STORAGE_MODE=RAM` (valeurs attendues : `RAM` ou `MARIADB`)
- Variables MariaDB (même si la feature n’est pas encore implémentée) avec exemples :
  - `DB_HOST=localhost`
  - `DB_PORT=3306`
  - `DB_USER=root`
  - `DB_PASSWORD=changeme`
  - `DB_NAME=express_minimal_db`
- Variables liées aux sessions/cookies déjà présentes ou très plausibles pour ce repo :
  - `SESSION_TTL_MS=604800000` (7 jours en ms)
  - `NODE_ENV=development`

Optionnel (si tu juges que c’est utile ET déjà cohérent avec le projet) :

- Un commentaire court pour expliquer `NODE_ENV` et l’effet sur `secure`.

## Critères de validation

- [ ] Le fichier `.env.example` existe à la racine.
- [ ] Il documente clairement le switch RAM vs MariaDB via `STORAGE_MODE`.
- [ ] Les variables MariaDB sont listées avec des valeurs d’exemple non sensibles.
- [ ] Les variables déjà utilisées dans le code (`SESSION_TTL_MS`, `NODE_ENV`) sont présentes et expliquées brièvement.
- [ ] Aucun secret réel, token, ou mot de passe privé n’est inclus.

## Notes / Cas limites

- Le projet peut tourner sans MariaDB : l’exemple doit mettre `STORAGE_MODE=RAM` par défaut.
- Les commentaires doivent rester courts pour ne pas transformer `.env.example` en README.
