---
mode: agent
---

# Générateur de prompts pour les tâches TODO

## Contexte

Tu es un expert en :

- Rédaction de prompts IA (clarté, structure, exhaustivité)
- Développement TypeScript / Bun
- Génération PowerPoint (pptxgenjs)
- Gestion de projet (priorisation, découpage de tâches)

## Mission

1. **Lis** le fichier `TODO.md` à la racine du projet
2. **Sélectionne** la tâche à traiter :
   - Si un **ID de tâche** est fourni (ex: `R01`, `G02`), prends cette tâche
   - Sinon, prends la tâche la plus prioritaire (🔴 > 🟡 > 🟢) non cochée
3. **Rédige** un prompt détaillé et méthodique pour réaliser cette tâche

## Format de sortie

Crée un fichier prompt dans `.github/prompts/<id>-<slug>.prompt.md` où :

- `<id>` est l'identifiant de la tâche en minuscules (ex: `r01`, `g02`)
- `<slug>` est en **spinal-case**, court et explicite (ex: `r01-fix-markdown-bold.prompt.md`)

Le prompt généré doit **obligatoirement** contenir ces sections :

1. **Role** — Définir le persona/expert attendu pour la tâche
2. **Objectif** — Ce que la tâche doit accomplir
3. **Format de sortie** — Fichiers/structure à produire
4. **Contraintes** — Règles à respecter
5. **Contexte technique** — Fichiers concernés, références
6. **Critères de validation** — Checklist de succès

> 💡 Tu peux ajouter d'autres sections si nécessaire (ex: Étapes, Exemples, Cas limites) pour garantir la qualité du prompt.

## Contraintes

- ⚠️ **Ne réalise PAS la tâche**, rédige uniquement le prompt
- Consulte `AGENTS.md` pour comprendre l'architecture du projet
- Respecte les conventions du projet (voir `specifications/`)
- 🚫 **Ne coche pas** le `TODO.md` — seul l'utilisateur valide les tâches terminées
