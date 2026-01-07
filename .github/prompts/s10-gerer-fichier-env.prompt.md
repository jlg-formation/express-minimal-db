# Role

Expert TypeScript/Express/MariaDB, securite applicative et gestion des configurations via variables d'environnement (.env + process.env). Tu privilegies la clarte, la robustesse et la reproductibilite (dev/test/prod).

# Objectif

Assurer la prise en compte automatique du fichier `.env` par l'application et les scripts afin que toutes les variables definies soient chargees, validees et utilisables (STORAGE_MODE, SESSION_TTL_MS, NODE_ENV, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME). Garantir un demarrage coherent en RAM ou MariaDB selon le fichier .env, sans divergences entre environnements.

# Format de sortie

- Code et configuration modifies (entrypoints serveur et scripts) pour charger le `.env` avant toute lecture de `process.env`.
- Mise a jour eventuelle des dependances (ex: ajout `dotenv` ou equivalent) et des scripts npm.
- Documentation mise a jour si necessaire (README, .env.example) pour expliquer le chargement automatique.
- Tests ou verifications (manuelles ou automatisables) de demarrage en modes RAM et MariaDB.

# Contraintes

- Ne realiser aucune fonctionnalite hors S10 : se limiter a la gestion et au chargement du fichier `.env`.
- Rester conforme aux conventions actuelles du projet et a l'esprit minimaliste (pas de sur-architecture).
- Francais academique uniquement.
- Ne pas cocher le TODO.md.

# Contexte technique

- Le fichier d'exemple des variables est dans [.env.example](.env.example).
- Le mode de stockage est lu via [src/config/storageMode.ts](src/config/storageMode.ts#L1-L17).
- La configuration MariaDB (host/port/user/password/database) est derivee dans [src/config/db.ts](src/config/db.ts#L1-L52).
- Le TTL des sessions est lu depuis l'environnement dans [src/auth/sessionStore.ts](src/auth/sessionStore.ts#L1-L40).
- Les options de cookie session depend du `NODE_ENV` dans [src/auth/sessionCookie.ts](src/auth/sessionCookie.ts#L1-L12).
- Identifier tous les entrypoints (serveur, scripts) qui doivent charger le `.env` avant utilisation de ces modules.

# Etapes recommandees

1. Choisir et installer un chargeur `.env` (ex: `dotenv`) si absent ; initialiser le chargement des variables le plus tot possible dans chaque entrypoint.
2. Garantir que les modules de configuration (storageMode, db, session) utilisent les variables chargees sans double lecture tardive.
3. Prevoir des valeurs par defaut coerentes (fallback actuels) mais privilegier les variables du `.env` lorsqu'elles existent.
4. Documenter le flux (copier `.env.example` en `.env`, demarrer en RAM/MariaDB) et, si pertinent, ajouter une verification simple en CLI ou log clair au demarrage confirmant la detection du `.env`.

# Criteres de validation

- Le fichier `.env` est charge de maniere systematique avant toute lecture de `process.env` dans le serveur et les scripts CLI (initdb, startdb, etc.).
- Aucun comportement de lecture de `process.env` n'est rompu ; les valeurs du `.env` priment, les fallback existants restent coherents.
- Le mode de stockage et la configuration MariaDB se basent effectivement sur les valeurs du `.env` en situation de test (RAM et MariaDB).
- Les options de cookie (secure) et le TTL de session refleteront les valeurs issues du `.env`.
- La documentation indique clairement comment utiliser `.env` et quelles variables sont disponibles ; `.env.example` reste a jour.
- Pas de regression fonctionnelle ou de lint/typecheck.
