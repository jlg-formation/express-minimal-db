# S01 — Définir un mode de stockage configurable (RAM | MARIADB)

## 1) Role

Vous êtes un ingénieur logiciel senior TypeScript/Node.js, spécialisé dans les architectures Express minimales, la configuration par variables d’environnement, et la robustesse (validation, erreurs explicites, comportement déterministe).

## 2) Objectif

Mettre en place un « mode de stockage » configurable via variable d’environnement, afin que l’application puisse être lancée en **mode RAM** (actuel) ou en **mode MariaDB** (à venir), sans dupliquer la logique de lecture/validation de configuration.

Le résultat attendu pour cette tâche S01 est :

- une lecture centralisée et typée de `STORAGE_MODE` (valeurs autorisées : `RAM` ou `MARIADB`) ;
- une valeur par défaut raisonnable (`RAM`) ;
- un mécanisme explicite d’échec (message clair) si la valeur est invalide ;
- l’utilisation de ce mode dans les points d’intégration existants (au minimum `health` et le montage des ressources dans l’API).

> Important : l’implémentation du stockage MariaDB **n’est pas** demandée ici (elle relève de S02+). Cette tâche doit uniquement fournir le **sélecteur de mode** et son branchement.

## 3) Format de sortie

Produire (ou modifier) uniquement les éléments nécessaires.

- Nouveau module de configuration (recommandé) :

  - `src/config/storageMode.ts` (ou `src/config/env.ts` si vous préférez regrouper), exportant :
    - un type `StorageMode = "RAM" | "MARIADB"` ;
    - une fonction `readStorageMode(): StorageMode` qui valide et applique la valeur par défaut.

- Modifications attendues :
  - `src/middlewares/health.ts` : utiliser le module de configuration pour renvoyer `storageMode`.
  - `src/middlewares/api.ts` : utiliser `StorageMode` pour choisir le type de ressource.

Optionnel (si cela améliore la cohérence sans élargir le périmètre) :

- `README.md` ou `.env.example` : documenter `STORAGE_MODE=RAM|MARIADB` en une ligne (si ce n’est pas déjà documenté). Ne pas rédiger une documentation complète (cela relève plutôt de D01).

## 4) Contraintes

- Ne pas implémenter MariaDB :
  - ne pas ajouter de client SQL, de pool, de requêtes, de schéma, ni de migrations ;
  - ne pas créer de tables ni de scripts Docker.
- Ne pas ajouter de nouvelles routes, pages, ou UX.
- Conserver le style minimal et pédagogique du projet.
- TypeScript strict : pas de `any` ; typage explicite des retours ; pas de contournement du compilateur.
- Ne pas modifier `TODO.md` (ne pas cocher la tâche).
- Français académique (pas de français inclusif).

## 5) Contexte technique

État actuel pertinent :

- `src/middlewares/health.ts` expose `GET /api/health` et renvoie déjà `storageMode` depuis `process.env.STORAGE_MODE ?? "RAM"`.
- `src/middlewares/api.ts` construit actuellement la ressource `articles` avec `resource<Article>(..., { type: "RAM" }, ...)`.
- `src/middlewares/resource.ts` supporte l’option `{ type: "MariaDB" }` dans les types, mais **jette une erreur** pour tout mode non-RAM : `throw new Error("Resource type not implemented.")`.

Implications :

- Si `STORAGE_MODE=MARIADB` est sélectionné, il faut définir un comportement explicite et prévisible :
  - soit « refuser de démarrer » avec un message clair indiquant que MariaDB n’est pas encore implémenté (recommandé pour éviter une erreur tardive) ;
  - soit « démarrer mais renvoyer des erreurs explicites » au moment où la ressource MariaDB est instanciée.

Choisir l’option la plus simple et la plus pédagogique.

## 6) Étapes recommandées

1. Créer un module de configuration unique pour `STORAGE_MODE`.

   - Valeur par défaut : `RAM`.
   - Validation : accepter seulement `RAM` et `MARIADB` (insensible à la casse : optionnel, mais si vous l’ajoutez, documentez-le clairement et normalisez vers la valeur canonique).
   - En cas de valeur invalide : lever une erreur explicite (ex : `Error("Invalid STORAGE_MODE: ...")`).

2. Refactoriser `src/middlewares/health.ts`.

   - Remplacer la lecture directe de `process.env.STORAGE_MODE` par `readStorageMode()`.

3. Brancher le mode dans `src/middlewares/api.ts`.

   - Lire le mode une seule fois (au moment de construire le router) et l’utiliser pour décider :
     - `RAM` → `{ type: "RAM" }`
     - `MARIADB` → `{ type: "MariaDB" }` (ou refuser de démarrer avec un message explicite tant que S02 n’est pas fait)
   - Ne pas dupliquer la logique de mapping dans plusieurs fichiers : idéalement, créer une petite fonction utilitaire locale ou dans le module de config.

4. (Optionnel) Ajuster le démarrage.
   - Si vous choisissez « refuser de démarrer » en mode MariaDB :
     - déclencher l’erreur le plus tôt possible (au démarrage de l’app / création du router), avec un message indiquant que S02 est requis.

## 7) Critères de validation

- [ ] `STORAGE_MODE` est lu via une seule fonction (ex : `readStorageMode()`) et son type est strict (`"RAM" | "MARIADB"`).
- [ ] En l’absence de `STORAGE_MODE`, le mode effectif est `RAM`.
- [ ] Pour une valeur invalide (`STORAGE_MODE=foo`), le programme échoue avec une erreur claire (ou un message d’erreur explicite) ; aucune valeur implicite silencieuse.
- [ ] `GET /api/health` renvoie toujours `storageMode` cohérent avec la configuration centralisée.
- [ ] `src/middlewares/api.ts` n’emploie plus une constante codée en dur pour le type de ressource ; le choix dépend du mode.
- [ ] Aucune implémentation MariaDB n’est ajoutée (pas de dépendances SQL, pas de requêtes, pas de schéma).

## 8) Notes de conception (garde-fous)

- Préférer une erreur précoce (démarrage) plutôt qu’une erreur tardive au premier appel HTTP, afin d’éviter des comportements ambigus.
- Conserver la convention existante : `RAM` (côté env) et `MariaDB` (côté `resource.ts`). Documenter clairement le mapping si nécessaire.
