# TODO

> 🔴 Haute | 🟡 Moyenne | 🟢 Basse

---

## 1. 🧱 Backend (socle API)

- [ ] `B09` 🟡 Documenter les routes `users` (endpoints + exemples de réponses) dans le `README.md`

---

## 2. 🔐 Auth (cookie + session id)

- [x] `A01` 🔴 Créer un stockage de sessions (RAM) : `sessionId` → `userId` (+ date d’expiration si souhaité)
- [x] `A02` 🔴 Implémenter `POST /api/auth/register` (création de compte) avec mot de passe hashé (pas de stockage en clair)
- [x] `A03` 🔴 Implémenter `POST /api/auth/login` (création/rotation d’une session + cookie)
- [x] `A04` 🔴 Implémenter `POST /api/auth/logout` (suppression session + suppression cookie)
- [x] `A05` 🔴 Ajouter un middleware `requireAuth` basé sur le cookie (attacher l’utilisateur au `req`)
- [x] `A06` 🔴 Protéger l’accès à la liste des utilisateurs : `GET /api/users` seulement si authentifié
- [x] `A07` 🟡 Sécuriser les options de cookie (au minimum `httpOnly` + `sameSite`, et `secure` selon l’environnement)

---

## 3. 🗄️ Stockage (RAM / MariaDB)

- [x] `S01` 🔴 Définir un “mode de stockage” configurable (ex: `STORAGE_MODE=RAM|MARIADB`)
- [x] `S02` 🔴 Implémenter `resource(..., { type: "MariaDB" })` dans le router de ressource (actuellement non implémenté)
- [ ] `S03` 🔴 Concevoir le schéma MariaDB minimal : tables `users` et `sessions`, `articles`.
- [ ] `S04` 🔴 Ajouter une stratégie d’initialisation BDD (SQL d’amorçage ou migration minimale au démarrage)
- [ ] `S05` 🟡 Centraliser la config BDD via variables d’environnement (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, etc.)
- [ ] `S06` 🟡 Assurer la parité de comportement entre RAM et MariaDB (mêmes routes, mêmes statuts, mêmes champs)
- [ ] `S07` 🟡 Faire un script `npm run initdb` qui initialise la base de donnee MariaDB avec les tables `users`, `sessions`, et `articles`
- [ ] `S08` 🟡 Faire un script `npm run startdb` qui demarre un docker avec une base MariaDB. Gestion d'erreur ergonomique.
- [ ] `S09` 🟡 Quand le serveur express est demarre, afficher un message de log qui dit si il utilise la RAM ou MariaDB.
- [ ] `S10` 🔴 Gerer le fichier .env : utiliser les variables d'environnement qu'il definit.

---

## 4. 🌐 Frontend statique (HTML + JS + Tailwind CDN)

- [x] `F01` 🔴 Créer une page unique simple (ou 2 pages) : création de compte, login, logout
- [x] `F02` 🔴 Utiliser `fetch(..., { credentials: "include" })` pour envoyer/recevoir le cookie de session
- [x] `F03` 🔴 Afficher la liste des utilisateurs uniquement quand l’utilisateur est connecté (sinon afficher un message)
- [ ] `F04` 🟡 Gérer proprement les erreurs (mauvais login, session expirée, etc.) côté UI
- [ ] `F05` 🟢 Ajouter un style minimal Tailwind (sans composants supplémentaires)
- [x] `F06` 🔴 Ajouter des onglets **Connexion** et **Inscription**. Si l’utilisateur est authentifié, masquer ces deux onglets et afficher à la place un onglet **Déconnexion**.
- [ ] `F07` 🔴 Reprendre la logique de F03 mais aulieu d'afficher la liste des utilisateurs, afficher la liste des articles.
- [ ] `F08` 🔴 Lorsque connecte, permettre la creation d'un article et l'effacement d'article selectionnés.

---

## 5. 🧹 Qualité / DX

- [x] `H01` 🟡 Ajouter un fichier `.env.example` documentant le mode RAM vs MariaDB
- [x] `H02` 🟡 Ajouter un script `npm run typecheck` (ex: `tsc -p tsconfig.json --noEmit`)
- [ ] `H03` 🟢 Nettoyer les imports inutilisés / variables non utilisées (ex: `randomUUID` importé mais non utilisé)

---

## 6. 🚀 Documentation

- [ ] `D01` 🔴 Ajouter un `README.md` expliquant : lancement en RAM, lancement en MariaDB, variables d’env, endpoints auth
- [ ] `D02` 🟡 Documenter le workflow attendu côté frontend (register → login → accès liste users → logout)
