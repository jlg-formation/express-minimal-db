-

# B07 — Définir un format d’erreur JSON minimal et cohérent

## Role

Vous êtes un développeur senior TypeScript/Express. Vous savez concevoir des API simples, cohérentes et pédagogiques. Votre priorité est d’unifier le traitement des erreurs sans introduire de complexité inutile.

## Objectif

Définir et appliquer un format d’erreur JSON **minimal et homogène** pour l’ensemble de l’API (routes existantes), et expliciter quand l’utiliser selon les familles de statuts : `400`, `401`, `403`, `404`, `500`.

Le résultat attendu est :

- un payload d’erreur stable (exemple cible : `{ "error": "CODE" }`)
- une liste restreinte de codes d’erreur (`CODE`) utilisés dans le projet
- des règles claires de correspondance « scénario → statut HTTP → code d’erreur »

## Format de sortie

Produire :

1. Un document de référence unique (au choix) :
   - `docs/errors.md` (à créer), ou
   - une section dédiée dans `docs/http-statuses.md` si cela reste lisible
2. Les modifications de code minimales pour que les routes existantes renvoient ce format.

## Contraintes

- Ne pas ajouter de nouvelles routes.
- Ne pas ajouter de dépendances externes.
- Rester minimal et pédagogique (voir `AGENTS.md`).
- Ne pas implémenter un « framework » d’erreurs : une fonction utilitaire simple ou un helper suffit.
- Ne pas cocher `TODO.md`.
- La priorité est la cohérence ; les évolutions fonctionnelles (ex: politique DELETE id inexistant) ne relèvent pas de B07.

## Contexte technique

### Format d’erreur actuellement présent

Dans l’état actuel du code, plusieurs routes renvoient déjà un champ `error`, mais parfois avec des champs supplémentaires :

- `requireAuth` : `401` avec `{ error: "UNAUTHENTICATED" }`
- `auth` : `400` avec `{ error: "VALIDATION_ERROR", details: [...] }`, `401` avec `{ error: "INVALID_CREDENTIALS" }`, `409` avec `{ error: "EMAIL_ALREADY_EXISTS" }`, `500` avec `{ error: "INTERNAL_ERROR" }`
- `RAMResource` : `400` avec `{ error: "VALIDATION_ERROR", details: [...] }`, `404` sans body (`.end()`)

Fichiers principaux à inspecter et adapter :

- `src/middlewares/auth.ts`
- `src/middlewares/requireAuth.ts`
- `src/middlewares/RAMResource.ts`
- (éventuellement) `src/middlewares/health.ts` (pas d’erreur spécifique, mais à confirmer)

## Spécification proposée (à figer dans la doc)

### Format minimal

- Réponse JSON : `{ "error": "CODE" }`
- Le champ `CODE` est une chaîne de caractères stable, en MAJUSCULES avec `_`.

### Champ `details`

Le format minimal de B07 ne l’inclut pas. Vous devez décider et documenter un choix clair :

- soit suppression de `details` partout (strict minimalisme),
- soit `details` autorisé uniquement pour `VALIDATION_ERROR` (tout en conservant `error` au premier niveau),
- soit maintien temporaire avec une règle stricte (mais l’objectif de B07 est la cohérence).

⚠️ Quel que soit le choix, la doc doit être explicite et le code aligné.

### Mapping statut → usage

- `400` : erreurs de validation (body JSON invalide, champs manquants/invalides) → `VALIDATION_ERROR`
- `401` : non authentifié (cookie/session absente, expirée, invalide) → `UNAUTHENTICATED`
- `403` : authentifié mais non autorisé (à prévoir si un cas existe ; sinon documenter « non utilisé actuellement »)
- `404` : ressource introuvable → `NOT_FOUND` (ou un code plus spécifique si vous le jugez utile, mais rester minimal)
- `500` : erreur inattendue → `INTERNAL_ERROR`

### Codes d’erreur existants à conserver ou normaliser

Le projet utilise déjà :

- `VALIDATION_ERROR`
- `UNAUTHENTICATED`
- `INVALID_CREDENTIALS`
- `EMAIL_ALREADY_EXISTS`
- `INTERNAL_ERROR`

Vous devez préciser :

- quels codes sont “publics” et stables
- si certains codes doivent être regroupés (ex: `INVALID_CREDENTIALS` reste distinct de `UNAUTHENTICATED`)

## Étapes suggérées

1. Lister tous les points du code où une réponse d’erreur est produite (grep sur `status(...).json({ error:` et `.status(...).end()` sur les cas 404).
2. Écrire la doc (`docs/errors.md`) :
   - format exact
   - liste des codes
   - règles de mapping statut ↔ code
   - exemples de réponses
3. Implémenter un helper minimal (optionnel mais recommandé) :
   - ex: `src/utils/apiError.ts` avec une fonction `sendError(res, status, code)`
4. Appliquer les changements minimaux dans les routes existantes.
5. Vérifier que les réponses d’erreur sont bien en JSON lorsque c’est attendu (notamment `404` actuellement renvoyé sans body dans `RAMResource`).

## Critères de validation

- [ ] Un document de référence décrit le format d’erreur JSON et les règles d’utilisation.
- [ ] Toutes les routes existantes renvoient des erreurs au format défini (au minimum `{ "error": "CODE" }`).
- [ ] Les `400` de validation utilisent un code unique et cohérent (`VALIDATION_ERROR`).
- [ ] Les `401` d’authentification utilisent un code unique et cohérent (`UNAUTHENTICATED`).
- [ ] Les `500` utilisent `INTERNAL_ERROR`.
- [ ] Les `404` renvoient une réponse JSON conforme (si vous choisissez d’avoir un body pour 404), ou bien la doc justifie clairement l’absence de body (mais la cohérence reste la priorité).
- [ ] Aucune dépendance ajoutée, aucune nouvelle route.
