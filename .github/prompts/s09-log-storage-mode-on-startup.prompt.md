# S09 — Log du mode de stockage au démarrage

## Role

Tu es un développeur senior TypeScript/Node.js, spécialiste d’Express et de la lisibilité opérationnelle (DX/observabilité minimale). Tu travailles dans un projet pédagogique volontairement minimal.

## Objectif

Quand le serveur Express démarre, afficher **un message de log unique** indiquant clairement si l’application utilise le stockage **RAM** ou **MariaDB** (selon `STORAGE_MODE`).

Le message doit apparaître au démarrage (au moment de `app.listen`) et ne doit pas dépendre d’une requête HTTP.

## Format de sortie

- Mettre à jour le code existant afin d’afficher un log au démarrage.
- Fichiers susceptibles d’être modifiés :
  - `src/server.ts` (principal)
  - éventuellement `src/config/storageMode.ts` (uniquement si nécessaire, éviter si possible)
- Aucun nouveau fichier n’est requis.

## Contraintes

- Ne pas ajouter de nouvelle page, route, middleware ou fonctionnalité.
- Ne pas modifier le comportement des endpoints.
- Ne pas introduire de nouvelles dépendances.
- Le log doit être **déterministe** et **exécuté une seule fois** au démarrage.
- Utiliser les conventions et le style existants (imports ES, TypeScript, messages concis).
- Français académique dans les messages et la documentation.

## Contexte technique

- Le mode de stockage est lu via `readStorageMode()` dans `src/config/storageMode.ts`.
- Le mode est déjà utilisé dans `src/middlewares/api.ts` pour choisir le type de ressource (`RAM` vs `MariaDB`).
- Le serveur est démarré dans `src/server.ts` via `app.listen(port, ...)` et log actuellement :
  - `Server started on port ${port}`

Remarque : `readStorageMode()` peut lever une exception si `STORAGE_MODE` a une valeur invalide. Il est acceptable que l’application échoue au démarrage dans ce cas, mais le message d’erreur doit rester clair (ne pas masquer l’erreur).

## Étapes recommandées

1. Dans `src/server.ts`, appeler `readStorageMode()` **avant** `app.listen` ou dans son callback, en veillant à ce que l’appel n’ait lieu qu’une fois.
2. Adapter le log de démarrage pour inclure le mode, par exemple :
   - `Server started on port 3000 (storage: RAM)`
   - ou deux lignes :
     - `Server started on port 3000`
     - `Storage mode: RAM`
       Choisir l’option la plus simple et la plus cohérente avec l’existant.
3. Vérifier qu’aucun log du mode n’apparaît par requête (ne pas le mettre dans le middleware `log()` ni dans un handler).

## Critères de validation

- [ ] En lançant `npm run dev` avec `STORAGE_MODE=RAM` (ou sans variable), la console affiche au démarrage un message indiquant `RAM`.
- [ ] En lançant `npm run dev` avec `STORAGE_MODE=MARIADB`, la console affiche au démarrage un message indiquant `MARIADB`.
- [ ] Le message est affiché **une seule fois** par démarrage du processus.
- [ ] Aucune route, statut HTTP, payload, ni logique d’authentification n’est modifié.
- [ ] Le typage TypeScript reste valide (`npm run typecheck`).
