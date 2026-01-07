# H02 — Ajouter un script npm `typecheck`

## Role

Tu es un·e développeur·se TypeScript / Node.js expérimenté·e, à l’aise avec la configuration `tsc`, les projets ESM (`"type": "module"`) et les conventions de scripts npm.

## Objectif

Ajouter un script `npm run typecheck` qui exécute une vérification de types TypeScript sans générer de fichiers, afin de détecter rapidement les erreurs de typage en CI/local.

## Format de sortie

- Modifier uniquement le fichier suivant :
  - `package.json`
- Le script ajouté doit être accessible via :
  - `npm run typecheck`

## Contraintes

- Ne pas implémenter d’autres tâches du `TODO.md`.
- Ne pas modifier le code applicatif (`src/**`, `public/**`).
- Ne pas changer la stratégie de build existante (`npm run build` doit rester `tsc`).
- Conserver le projet en ESM (ne pas retirer `"type": "module"`).
- Le script `typecheck` ne doit **pas** écrire dans `dist/`.
- Garder le changement minimal, lisible, et cohérent avec les scripts existants.

## Contexte technique

- Le projet est un exemple Express minimal (voir `AGENTS.md`).
- La config TypeScript actuelle est dans `tsconfig.json` avec :
  - `module: "nodenext"`
  - `moduleResolution: "nodenext"`
  - `outDir: "dist"`
- Les scripts npm actuels (dans `package.json`) incluent notamment :
  - `dev`: `tsx watch src/server.ts`
  - `build`: `tsc`
  - `preview`: `node dist/server.js`

## Critères de validation

- [ ] `npm run typecheck` existe dans `package.json`.
- [ ] `npm run typecheck` exécute TypeScript en mode vérification uniquement (ex: `tsc -p tsconfig.json --noEmit`).
- [ ] L’exécution de `npm run typecheck` ne crée/écrit pas de fichiers de build (pas de sortie dans `dist/`).
- [ ] `npm run build` reste inchangé et continue de fonctionner.

## Étapes suggérées

1. Ouvrir `package.json` et ajouter un script `typecheck`.
2. Utiliser une commande `tsc` explicite ciblant le `tsconfig.json` et désactivant l’émission de fichiers.
3. Lancer localement :
   - `npm run typecheck`
   - `npm run build`
4. Vérifier que `dist/` n’a pas été modifié par `typecheck` (si `dist/` existe déjà, vérifier qu’aucun fichier n’a changé).

## Commande attendue (référence)

- `tsc -p tsconfig.json --noEmit`
