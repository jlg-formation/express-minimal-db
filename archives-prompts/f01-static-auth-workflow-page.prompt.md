# Role

Tu es un développeur frontend “vanilla” expérimenté (HTML + JavaScript), avec de bonnes pratiques d’intégration et une approche très pragmatique.

# Objectif

Créer un frontend statique **sans framework** (HTML + JavaScript) qui contient **uniquement le nécessaire** pour un workflow d’authentification :

- créer un utilisateur (register)
- se connecter (login)
- se déconnecter (logout)

L’UI doit être volontairement simple et pédagogique.

# Format de sortie

- Mettre à jour le frontend existant dans le dossier `public/`.
- Fichiers attendus (proposition minimale) :
  - `public/index.html`
  - `public/app.js`

# Contraintes

- Pas de framework (pas de React/Vue/Svelte/etc.).
- TailwindCSS uniquement via CDN (pas de build CSS).
- Ne pas ajouter de pages/features “nice to have”.
- Implémenter **F01 seulement** : l’UI register/login/logout.
  - Ne pas implémenter F02/F03 (credentials, affichage users) au-delà d’un squelette minimal si nécessaire.
- Garder le code lisible et court.

# Contexte technique

- Le serveur Express sert les fichiers statiques via `express.static("./public")` dans [src/server.ts](src/server.ts).
- Le dossier `public/` existe et contient déjà un `index.html` minimal.
- Les endpoints d’auth seront côté backend (tâches A02–A04). Pour le frontend, on vise ces routes (à appeler quand elles existeront) :
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`

> Note : l’API d’auth peut ne pas être implémentée au moment du développement F01. Le frontend doit rester simple, sans logique complexe.

# Spécification UI (minimaliste)

Dans `public/index.html` :

- Un titre (ex: “Express Minimal Auth”).
- 3 blocs distincts et très simples :

  1. **Créer un compte** (register)
     - champs : `email`, `displayName`, `password`
     - bouton “Créer le compte”
  2. **Se connecter** (login)
     - champs : `email`, `password`
     - bouton “Se connecter”
  3. **Se déconnecter** (logout)
     - bouton “Se déconnecter”

- Une zone de message unique (ex: `<div id="status"></div>`) pour afficher un retour simple (succès/erreur texte).

Dans `public/app.js` :

- Ajouter les handlers d’évènements des formulaires/boutons.
- Centraliser une fonction `setStatus(message, type)` (type: `success|error|info`) pour afficher du texte.
- Préparer des fonctions `register()`, `login()`, `logout()` qui font un `fetch` vers les endpoints prévus.
  - Pour **F01**, il suffit de faire un appel minimal et d’afficher le résultat dans `#status`.
  - Ne pas ajouter de logique d’UI avancée (pas de routing, pas de state management).

# Détails d’implémentation (pragmatiques)

- Inclure Tailwind via CDN dans le `<head>`.
- Utiliser des classes Tailwind simples (layout centré, spacing, inputs, boutons). Aucune “thématique” complexe.
- Conserver un HTML accessible : labels associés aux inputs, `type="email"` / `type="password"`.
- `fetch` : utiliser `Content-Type: application/json` et `JSON.stringify`.
- Gestion d’erreur minimale :
  - si réponse non-OK → afficher un message d’erreur générique + éventuellement le body texte/json si dispo.

# Critères de validation

- Le serveur affiche une page lisible sur `http://localhost:3000/`.
- La page contient exactement (ou essentiellement) les éléments nécessaires : register, login, logout.
- Tailwind est chargé via CDN (styles visibles).
- Les actions déclenchent des `fetch` vers `/api/auth/*` et affichent un message dans la zone `#status`.
- Pas de framework, pas de build tooling frontend.

# Cas limites (à traiter minimalement)

- Champs vides : bloquer l’envoi et afficher un message simple.
- Backend non prêt / endpoint manquant : afficher un message d’erreur lisible (sans stacktrace).

# Exemple de payloads attendus (indicatif)

- Register
  - `{ "email": "a@b.com", "displayName": "Alice", "password": "secret" }`
- Login
  - `{ "email": "a@b.com", "password": "secret" }`
- Logout
  - pas de body (ou body vide), `POST`.
