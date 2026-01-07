# TODO

> 🔴 Haute | 🟡 Moyenne | 🟢 Basse

Ce fichier liste les tâches restantes pour rendre l’application réellement exploitable en production.

---

## 1. 🧱 Fonctionnel (API “prod-ready”)

- [x] `P01` 🔴 Rendre le chargement de `.env` optionnel (démarrage OK si le fichier est absent, sans contredire le README)
- [x] `P02` 🔴 Ne pas exposer la liste des utilisateurs (ne pas implémenter `GET /api/users` ; ne jamais renvoyer l’ensemble des comptes via l’API)
- [x] `P03` 🔴 Assurer la parité RAM ↔ MariaDB (mêmes routes, mêmes statuts, mêmes erreurs, mêmes champs)
- [x] `P04` 🟡 Supporter `PORT` (et éventuellement `HOST`) via variables d’environnement pour l’hébergement

---

## 2. 🧪 Tests

- [ ] `T01` 🔴 Remplacer le script `npm test` factice par de vrais tests automatisés
- [ ] `T02` 🔴 Ajouter une suite de tests API (RAM) : auth (register/login/logout), `requireAuth`, articles, health
- [ ] `T03` 🔴 Ajouter une suite de tests d’intégration API (MariaDB) : démarrage DB + init schema + exécution tests en `STORAGE_MODE=MARIADB`
- [ ] `T04` 🟡 Ajouter des tests E2E (Playwright) pour le workflow minimal (register → login → CRUD articles → logout)

---

## 3. 🧹 Refactor (qualité de code)

- [ ] `R01` 🟡 Isoler l’app Express dans une fabrique testable (ex: `createApp()`), afin de tester sans ouvrir de port
- [ ] `R02` 🟡 Dédupliquer les utilitaires transverses (ex: `coerceNumber`) sans changer les comportements
- [ ] `R03` 🟡 Centraliser les validations auth (login/register) dans `src/validators/` avec un style cohérent
- [ ] `R04` 🟢 Nettoyer le code (imports inutilisés, variables mortes) et maintenir `npm run typecheck` au vert

---

## 4. 🔒 Sécurité

- [ ] `S01` 🔴 Ajouter un rate-limit sur `/api/auth/login` (et éventuellement `/api/auth/register`) contre la force brute
- [ ] `S02` 🔴 Durcir la configuration en production (refuser ou signaler fortement les valeurs dangereuses : secrets par défaut, paramètres incohérents)
- [ ] `S03` 🟡 Ajouter des en-têtes de sécurité (`helmet` ou équivalent) avec une configuration minimale documentée
- [ ] `S04` 🟡 Clarifier et documenter la stratégie CSRF / cookies (choix `sameSite`, contraintes HTTPS, cas cross-site)
- [ ] `S05` 🟡 Ajouter des bornes de robustesse (limite taille JSON, erreurs non verbeuses, pas de fuite d’info interne)

---

## 5. 🚀 Déploiement et exploitation

- [ ] `DPL01` 🔴 Définir une stratégie de déploiement reproductible (Docker OU Node natif) avec procédure de bout en bout
- [ ] `DPL02` 🟡 Ajouter un “readiness check” en mode MariaDB (health distinct : alive vs ready, ou équivalent)
- [ ] `DPL03` 🟡 Implémenter l’arrêt gracieux (`SIGTERM`/`SIGINT`) : fermeture HTTP + pool MariaDB

---

## 6. 📚 Documentation

- [ ] `DOC01` 🔴 Mettre à jour le README pour refléter l’état réel (MariaDB présent) et documenter précisément `startdb`, `initdb`, `STORAGE_MODE`, endpoints `auth/users/articles/health`
- [ ] `DOC02` 🟡 Ajouter une section “Exploitation” (variables production, rotation secrets, diagnostic, logs)
- [ ] `DOC03` 🟡 Ajouter une checklist de release (typecheck, tests, scénarios manuels si E2E absent, cookie/HTTPS)
