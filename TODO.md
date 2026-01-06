# TODO

> 🔴 Haute | 🟡 Moyenne | 🟢 Basse

---

## 1. 🧱 Backend (socle API)

- [ ] `B01` 🔴 Servir un frontend statique (ex: dossier `public/`) via Express
- [ ] `B02` 🔴 Normaliser le parsing JSON au niveau global (`app.use(express.json())`) plutôt que par ressource
- [ ] `B03` 🟡 Clarifier les routes actuelles (ex: `/api/users`) et leur comportement (statuts 200/201/204/404)
- [ ] `B04` 🟡 Ajouter une validation minimale des payloads (au moins pour la création d’utilisateur)
- [ ] `B05` 🟢 Ajouter un endpoint simple de santé (ex: `/api/health`) pour vérifier le mode de stockage actif

---

## 2. 🔐 Auth (cookie + session id)

- [ ] `A01` 🔴 Créer un stockage de sessions (RAM) : `sessionId` → `userId` (+ date d’expiration si souhaité)
- [ ] `A02` 🔴 Implémenter `POST /api/auth/register` (création de compte) avec mot de passe hashé (pas de stockage en clair)
- [ ] `A03` 🔴 Implémenter `POST /api/auth/login` (création/rotation d’une session + cookie)
- [ ] `A04` 🔴 Implémenter `POST /api/auth/logout` (suppression session + suppression cookie)
- [ ] `A05` 🔴 Ajouter un middleware `requireAuth` basé sur le cookie (attacher l’utilisateur au `req`)
- [ ] `A06` 🔴 Protéger l’accès à la liste des utilisateurs : `GET /api/users` seulement si authentifié
- [ ] `A07` 🟡 Sécuriser les options de cookie (au minimum `httpOnly` + `sameSite`, et `secure` selon l’environnement)

---

## 3. 🗄️ Stockage (RAM / MariaDB)

- [ ] `S01` 🔴 Définir un “mode de stockage” configurable (ex: `STORAGE_MODE=RAM|MARIADB`)
- [ ] `S02` 🔴 Implémenter `resource(..., { type: "MariaDB" })` dans le router de ressource (actuellement non implémenté)
- [ ] `S03` 🔴 Concevoir le schéma MariaDB minimal : tables `users` et `sessions`
- [ ] `S04` 🔴 Ajouter une stratégie d’initialisation BDD (SQL d’amorçage ou migration minimale au démarrage)
- [ ] `S05` 🟡 Centraliser la config BDD via variables d’environnement (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, etc.)
- [ ] `S06` 🟡 Assurer la parité de comportement entre RAM et MariaDB (mêmes routes, mêmes statuts, mêmes champs)

---

## 4. 🌐 Frontend statique (HTML + JS + Tailwind CDN)

- [ ] `F01` 🔴 Créer une page unique simple (ou 2 pages) : création de compte, login, logout
- [ ] `F02` 🔴 Utiliser `fetch(..., { credentials: "include" })` pour envoyer/recevoir le cookie de session
- [ ] `F03` 🔴 Afficher la liste des utilisateurs uniquement quand l’utilisateur est connecté (sinon afficher un message)
- [ ] `F04` 🟡 Gérer proprement les erreurs (mauvais login, session expirée, etc.) côté UI
- [ ] `F05` 🟢 Ajouter un style minimal Tailwind (sans composants supplémentaires)

---

## 5. 🧹 Qualité / DX

- [ ] `H01` 🟡 Ajouter un fichier `.env.example` documentant le mode RAM vs MariaDB
- [ ] `H02` 🟡 Ajouter un script `npm run typecheck` (ex: `tsc -p tsconfig.json --noEmit`)
- [ ] `H03` 🟢 Nettoyer les imports inutilisés / variables non utilisées (ex: `randomUUID` importé mais non utilisé)

---

## 6. 🚀 Documentation

- [ ] `D01` 🔴 Ajouter un `README.md` expliquant : lancement en RAM, lancement en MariaDB, variables d’env, endpoints auth
- [ ] `D02` 🟡 Documenter le workflow attendu côté frontend (register → login → accès liste users → logout)
