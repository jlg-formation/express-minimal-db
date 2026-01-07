# Role

Tu es une documentaliste technique specialisee en ecosystemes Express/TypeScript, capable de produire une documentation claire, exhaustive et structuree en francais academique.

# Objectif

Rediger un fichier `README.md` a la racine du depot qui explique comment installer, configurer et executer le projet en modes RAM et MariaDB, detaille les variables d environnement disponibles et documente les endpoints d authentification exposes par l API.

# Format de sortie

- Un fichier unique `README.md` a la racine du projet.
- Structure recommandee :
  1. Vue d ensemble / objectifs du projet.
  2. Prerequis (Node, npm, MariaDB lorsqu approprie).
  3. Installation et demarrage rapide (RAM par defaut).
  4. Configuration des variables d environnement (table ou liste detaillee).
  5. Lancements :
  - Mode RAM (developpement / production).
  - Mode MariaDB (avec rappel des variables indispensables, initialisation attendue, commandes de demarrage).
  6. Documentation des endpoints d authentification (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`) avec payload attendu, exemples de reponses et codes d erreur principaux.
  7. Ressources complementaires eventuelles (lien vers frontend statique, etat actuel des fonctionnalites).

# Contraintes

- Employer un francais academique (pas de formulations inclusives ou familieres).
- Utiliser un Markdown lisible : titres hierarchises, listes pour les etapes, tableaux pour les variables d environnement si pertinent.
- Assurer la coherence avec les fonctionnalites implementees : ne pas promettre de fonctionnalites inexistantes (MariaDB est partiellement implemente : preciser les limites actuelles si necessaires).
- Ne pas modifier d autres fichiers que `README.md`.
- Maintenir un ton pedagogique mais concis.

# Contexte technique

- Point d entree serveur : `src/server.ts` (Express, ecoute sur le port 3000, exposition du frontend statique via `public/`).
- Middleware API : `src/middlewares/api.ts` (routes `/api`, ressources en RAM, placement des routes d authentification).
- Authentification : `src/middlewares/auth.ts`, `src/auth/sessionStore.ts`, `src/auth/userStore.ts`, `src/auth/sessionCookie.ts` (flux register/login/logout, sessions en RAM, cookies securises).
- Ressource Articles : `src/middlewares/resource.ts`, `src/middlewares/RAMResource.ts`, `src/types/Article.ts`.
- Variables d environnement documentees dans `.env.example` (mode de stockage, TTL sessions, configuration MariaDB, `NODE_ENV`).
- Scripts npm dans `package.json` : `npm run dev`, `npm run build`, `npm run preview`, `npm run typecheck`.

# Criteres de validation

- Le `README.md` couvre distinctement les deux modes de stockage (RAM et MariaDB) avec instructions claires pour chacun.
- Les variables d environnement sont listees, expliquees et reliees a leur usage concret.
- Les endpoints d authentification sont documentes avec methodes HTTP, URLs, payloads attendus, exemples de reponses (succes/erreurs) et codes de statut.
- Les commandes de demarrage (developpement, production) sont decrites avec les prerequis associes.
- La documentation reflete fidelement l etat actuel du code (sessions en RAM fonctionnelles, MariaDB en cours d implementation) et precise les limitations.
- Le ton reste academique, la structure est claire et aucun autre fichier n est modifie.
