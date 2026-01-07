# P04 — Supporter PORT (et éventuellement HOST) via variables d’environnement

## 1. Role

Vous êtes un ingénieur logiciel senior spécialisé en Express (TypeScript) et en configuration applicative pour l’hébergement (approche 12-factor). Vous êtes rigoureux sur :

- la lecture et la validation des variables d’environnement
- des valeurs par défaut cohérentes (développement local) et des erreurs explicites (production)
- des changements minimaux, alignés sur le style existant du dépôt

## 2. Objectif

Permettre de configurer le serveur HTTP via des variables d’environnement, afin de faciliter l’hébergement (PaaS, conteneurs, reverse-proxy) :

- Supporter `PORT` pour choisir le port d’écoute (prioritaire)
- Supporter `HOST` de manière optionnelle (si défini) pour choisir l’interface d’écoute

Le comportement par défaut doit rester identique pour un développeur qui lance `npm run dev` sans configuration particulière.

## 3. Format de sortie

Produire des modifications ciblées dans le code existant.

Livrables attendus :

- Ajustements du point d’entrée serveur afin de prendre en compte `PORT` (et `HOST` si retenu)
- Ajout éventuel d’un module de configuration dédié dans `src/config/` (préféré si cela reste minimal)
- Mise à jour de `.env.example` et du `README.md` pour documenter ces variables

Ne pas créer de nouveaux endpoints, ni de nouvelles pages frontend.

## 4. Contraintes

- Respecter l’esprit “minimal et pédagogique” décrit dans [AGENTS.md](AGENTS.md).
- Conserver le chargement `.env` optionnel (ne pas régresser P01) via [src/config/env.ts](src/config/env.ts).
- Ne pas modifier le comportement fonctionnel de l’API (auth, articles, health) : uniquement la configuration d’écoute.
- Ne pas introduire de dépendance externe supplémentaire.
- Maintenir `npm run typecheck` au vert.
- Ne pas cocher la tâche dans `TODO.md`.

## 5. Contexte technique

### Point d’entrée serveur

- Le serveur est initialisé dans [src/server.ts](src/server.ts) avec un port actuellement codé en dur (`3000`).
- Le fichier `.env` est chargé via `loadEnv()` : [src/config/env.ts](src/config/env.ts).

### Style de lecture/validation des variables d’environnement

Le dépôt possède déjà des lecteurs d’ENV avec :

- valeurs par défaut
- trimming
- validation et exceptions explicites si invalide

Exemples :

- Lecture du mode de stockage : [src/config/storageMode.ts](src/config/storageMode.ts)
- Lecture de la config MariaDB : [src/config/db.ts](src/config/db.ts)

Le comportement attendu pour `PORT`/`HOST` doit s’aligner sur cette approche.

### Documentation

- Variables actuelles documentées : [README.md](README.md) et [.env.example](.env.example)

## 6. Critères de validation

Checklist de succès :

- Démarrage sans `PORT` ni `HOST` : le serveur démarre comme avant, sur le port par défaut `3000`.
- Démarrage avec `PORT=4000` : le serveur écoute sur `4000`.
- Si `HOST` est implémenté :
  - Démarrage avec `HOST=127.0.0.1` (et `PORT` quelconque) : le serveur écoute sur cette interface.
  - Si `HOST` est vide ou uniquement des espaces, il est traité comme “non défini”.
- Validation de `PORT` :
  - si `PORT` est défini mais invalide (non numérique, `0`, négatif, ou hors plage), le serveur échoue au démarrage avec une erreur explicite.
  - la plage acceptée doit être cohérente avec un port TCP valide (typiquement `1..65535`).
- Le log de démarrage indique clairement le port (et le host si applicable) et conserve l’information sur `storageMode`.
- `.env.example` documente `PORT` (et `HOST` si implémenté).
- `README.md` mentionne ces variables et donne au moins un exemple d’exécution (ex: `PORT=8080 npm run dev`).

---

## Étapes recommandées (méthodiques)

1. **Décider du niveau de factorisation (minimal)**

   - Option A (très minimal) : lire `process.env.PORT` et `process.env.HOST` directement dans [src/server.ts](src/server.ts).
   - Option B (recommandée si cela reste court) : créer un lecteur `readServerConfig()` dans `src/config/` (ex: `src/config/server.ts`) et l’utiliser dans [src/server.ts](src/server.ts), sur le modèle de [src/config/db.ts](src/config/db.ts).

2. **Implémenter `PORT`**

   - `PORT` doit surcharger le port par défaut `3000`.
   - Appliquer `trim()` avant parsing.
   - Parsing attendu : `Number.parseInt(raw, 10)` puis validation.

3. **Implémenter `HOST` (optionnel)**

   - Lire `HOST`, `trim()`.
   - Si la valeur est vide après trim, considérer `HOST` comme non défini.
   - Au moment de `app.listen`, ne pas passer d’argument “host” si `HOST` est non défini (afin d’éviter une signature ambiguë et de conserver le comportement actuel).

4. **Mettre à jour la documentation**

   - Ajouter `PORT` (et `HOST` si applicable) dans [.env.example](.env.example).
   - Ajouter une note dans [README.md](README.md) :
     - valeurs par défaut
     - exemple de surcharge via variables d’environnement

5. **Vérifier le typage**

   - Exécuter `npm run typecheck`.

---

## Cas limites à couvrir explicitement

- `PORT=" 3000 "` doit fonctionner.
- `PORT=""` ou `PORT="   "` doit être traité comme “non défini” (retour au défaut), ou rejeté si vous choisissez une politique plus stricte ; dans tous les cas, documenter et rester cohérent.
- `PORT="abc"` doit provoquer une erreur de démarrage explicite.
- `HOST="   "` doit être traité comme non défini.

---

## Règles de non-régression

- Ne pas modifier les routes existantes.
- Ne pas modifier le format d’erreur de l’API.
- Ne pas ajouter de variables d’environnement sans justification.
