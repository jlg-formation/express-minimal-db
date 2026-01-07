# Express Minimal DB

## Vue d ensemble du projet

Ce depot illustre une application Express volontairement minimaliste, ecrite en TypeScript, qui combine une API REST, une authentification par session HTTP et un site statique livre tel quel. Le serveur expose des ressources "articles" en mode RAM, gere la creation et la gestion de comptes utilisateurs, et diffuse l interface publique situee dans le dossier `public/`.

## Prerequis

- Node.js 24.x (le fichier `package.json` contient une configuration Volta fixee a 24.12.0).
- npm 11.x ou compatible.
- MariaDB 10.6+ si vous preparez l integration future du mode base de donnees (non encore disponible dans le code).

## Installation et demarrage rapide (mode RAM)

1. Cloner le depot puis ouvrir un terminal a la racine.
2. Installer les dependances : `npm install`.
3. Copier `.env.example` vers `.env` si vous souhaitez personnaliser les variables (facultatif pour le mode RAM).
4. Lancer le serveur en surveillance : `npm run dev`.
5. Ouvrir http://localhost:3000 pour tester le frontend statique ; l API est disponible sous http://localhost:3000/api.

## Configuration des variables d environnement

Les variables suivantes sont supportees (voir `.env.example`). Les valeurs par defaut couvrent le mode RAM.

| Nom            | Description                                                                                            | Valeur par defaut  |
| -------------- | ------------------------------------------------------------------------------------------------------ | ------------------ |
| PORT           | Port d’ecoute HTTP du serveur.                                                                         | 3000               |
| HOST           | Interface d’ecoute (optionnel). Si non defini, Express ecoute sur toutes les interfaces.               | (non defini)       |
| STORAGE_MODE   | Selection du backend de stockage (`RAM` ou `MARIADB`). Seul `RAM` est operationnel dans l etat actuel. | RAM                |
| SESSION_TTL_MS | Duree de vie des sessions en millisecondes (7 jours par defaut).                                       | 604800000          |
| NODE_ENV       | Contexte d execution (`development` ou `production`). Determine notamment l option `secure` du cookie. | development        |
| DB_HOST        | Hote MariaDB pour le mode `MARIADB`.                                                                   | localhost          |
| DB_PORT        | Port MariaDB.                                                                                          | 3306               |
| DB_USER        | Utilisateur MariaDB.                                                                                   | root               |
| DB_PASSWORD    | Mot de passe MariaDB.                                                                                  | changeme           |
| DB_NAME        | Nom de la base MariaDB.                                                                                | express_minimal_db |

Le serveur (`npm run dev` / `npm run preview`) ainsi que les scripts CLI (`npm run initdb`, `npm run startdb`) chargent automatiquement le fichier `.env` s'il est present a la racine du projet. Si le fichier est absent, les valeurs par defaut documentees ci-dessus sont utilisees.

### Exemples (surcharge du port / host)

- Bash / Linux / macOS : `PORT=8080 npm run dev`
- PowerShell : `$env:PORT=8080; npm run dev`
- PowerShell (host + port) : `$env:HOST="127.0.0.1"; $env:PORT=8080; npm run dev`

## Lancements cibles

### Mode RAM (fonctionnel)

- Developpement : `npm run dev` demarre `tsx` avec rechargement a chaud.
- Controle rapide du typage : `npm run typecheck`.
- Construction puis previsualisation :
  1. `npm run build`
  2. `npm run preview`

### Mode MariaDB (en cours d integration)

Le code source expose un interrupteur `STORAGE_MODE`, mais la branche MariaDB n est pas implantee dans `resource.ts`. Tant que cette implementation n existe pas, conserver `STORAGE_MODE=RAM`. Preparez toutefois votre serveur MariaDB et un schema minimal (tables `users` et `sessions`) pour faciliter l integration future.

## Endpoints d authentification

Chaque route attend et renvoie du JSON. Les reponses d erreur suivent le schema `{ "error": CODE, "details": ... }` lorsque pertinent.

### POST /api/auth/register

- **Objet** : creer un nouvel utilisateur (email unique) en stockant un mot de passe hache.
- **Payload requis** :

```json
{
  "email": "alice@example.com",
  "displayName": "Alice",
  "password": "motdepassefort"
}
```

- **Reponse 201** :

```json
{
  "id": "uuid",
  "email": "alice@example.com",
  "displayName": "Alice"
}
```

- **Erreurs courantes** : 400 `VALIDATION_ERROR`, 409 `EMAIL_ALREADY_EXISTS`, 500 `INTERNAL_ERROR`.

### POST /api/auth/login

- **Objet** : verifier les identifiants, creer une session et deposer un cookie `sid` HTTP only.
- **Payload requis** :

```json
{
  "email": "alice@example.com",
  "password": "motdepassefort"
}
```

- **Reponse 200** :

```json
{
  "id": "uuid",
  "email": "alice@example.com",
  "displayName": "Alice"
}
```

- **Effets secondaires** : un cookie `sid` est renvoye avec les options fournies par `getSessionCookieOptions` (`httpOnly`, `sameSite=lax`, `secure` uniquement en production).
- **Erreurs courantes** : 400 `VALIDATION_ERROR`, 401 `INVALID_CREDENTIALS`, 500 `INTERNAL_ERROR`.

### POST /api/auth/logout

- **Objet** : supprimer la session active et effacer le cookie `sid`.
- **Reponse 204** (sans corps).
- **Erreurs courantes** : 500 `INTERNAL_ERROR`.

## Ressources complementaires

- Frontend statique : fichiers `public/index.html` et `public/app.js`, construits sans framework et bases sur Tailwind via CDN.
- Ressource articles : disponible sous `/api/articles`, protege par le middleware `requireAuth`. Les articles sont stockes en memoire avec validations cote serveur.
- Middleware de sante : `/api/health` renvoie un statut JSON pour supervision basique.

## Limitations connues

- Les donnees (utilisateurs, sessions, articles) sont perdues lors du redemarrage en mode RAM.
- La couche MariaDB est planifiee mais absente : ne basculez pas `STORAGE_MODE` sur `MARIADB` tant que l implementation n est pas complete.
- Aucun jeu de tests automatises n est fourni pour le moment.
