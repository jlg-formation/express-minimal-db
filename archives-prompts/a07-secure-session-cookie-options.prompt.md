# A07 — Sécuriser les options du cookie de session

## Role

Tu es un·e développeur·se backend Node.js / Express expérimenté·e, avec une bonne maîtrise des cookies HTTP (attributs `httpOnly`, `sameSite`, `secure`, `path`, etc.), des contraintes ESM TypeScript, et des bonnes pratiques de sécurité “minimalistes” adaptées à un projet pédagogique.

## Objectif

Rendre la configuration du cookie de session cohérente et plus sûre sur tout le backend :

- à la création du cookie (login)
- à la suppression du cookie (logout)
- au nettoyage automatique du cookie quand la session est invalide/expirée (`requireAuth`)

Au minimum :

- `httpOnly` activé
- `sameSite` défini
- `secure` activé uniquement selon l’environnement (ex: `NODE_ENV=production`)

## Format de sortie

- Modifier uniquement les fichiers suivants (sauf si un refactor minimal supplémentaire est nécessaire pour éviter de dupliquer les options) :
  - `src/middlewares/auth.ts`
  - `src/middlewares/requireAuth.ts`
  - (optionnel) un petit helper partagé dans `src/auth/` ou `src/utils/` pour centraliser les options du cookie

## Contraintes

- Ne pas implémenter d’autres tâches du `TODO.md`.
- Ne pas changer le flux fonctionnel (register → login → accès ressources protégées → logout).
- Garder le projet minimal : pas de dépendance externe.
- Rester compatible ESM (`"type": "module"`) et `moduleResolution: nodenext`.
- Ne pas introduire de nouveaux endpoints.
- Ne pas casser l’expérience en développement local (HTTP) : `secure` ne doit pas être forcé en dev.

## Contexte technique

- Le cookie de session est défini dans `src/middlewares/auth.ts` via `res.cookie(SESSION_COOKIE_NAME, ...)`.
  - Options actuelles : `httpOnly: true`, `sameSite: "lax"`, `secure` dépend de `NODE_ENV`, `path: "/"`, et `maxAge` si session expirante.
- Le cookie est effacé dans :
  - `src/middlewares/auth.ts` (`POST /logout`) via `res.clearCookie(SESSION_COOKIE_NAME, { path: "/" })`
  - `src/middlewares/requireAuth.ts` quand non authentifié/invalide via `res.clearCookie(SESSION_COOKIE_NAME, { path: "/" })`
- Le nom du cookie est centralisé : `SESSION_COOKIE_NAME` dans `src/auth/constants.ts`.

### Point important (cohérence)

Pour que `clearCookie(...)` fonctionne de manière fiable, il est souvent nécessaire de fournir les **mêmes attributs** (au minimum `path`, et selon les navigateurs aussi `sameSite`/`secure`) que ceux utilisés lors du `set-cookie`.

## Critères de validation

- [ ] Au login, le cookie est envoyé avec `httpOnly` et un `sameSite` explicite.
- [ ] `secure` est `true` uniquement en production (ou selon une logique clairement documentée).
- [ ] Au logout et lors d’échecs d’auth, la suppression du cookie utilise des options cohérentes avec celles du login.
- [ ] Les changements restent minimaux et localisés (pas de refonte large).
- [ ] `npm run build` et `npm run typecheck` passent.

## Étapes suggérées

1. Identifier un “cookie options object” unique (ex: `{ path: "/", httpOnly: true, sameSite: "lax", secure }`).
2. Réutiliser cet objet pour :
   - `res.cookie(...)` (en y ajoutant `maxAge` si nécessaire)
   - `res.clearCookie(...)`
3. Vérifier que `secure` reste compatible avec le dev local.
4. Lancer :
   - `npm run typecheck`
   - `npm run build`

## Notes / cas limites

- Ne pas passer `httpOnly` à `clearCookie` n’est pas toujours bloquant, mais garder les options alignées évite des surprises.
- Éviter `sameSite: "none"` en dev, car il impose généralement `secure: true` et casse en HTTP.
