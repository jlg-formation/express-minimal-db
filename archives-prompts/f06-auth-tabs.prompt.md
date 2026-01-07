# F06 — Tabs Connexion / Inscription / Déconnexion

## Role

Tu es un développeur frontend senior (vanilla JS + Tailwind via CDN) spécialisé dans les interfaces minimalistes et pédagogiques. Tu sais structurer un petit UI state sans framework, en gardant le code lisible et sans sur-ingénierie.

## Objectif

Implémenter un système d’onglets pour l’authentification sur la page statique :

- Quand l’utilisateur **n’est pas authentifié** : afficher 2 onglets **Connexion** et **Inscription**, et n’afficher **qu’un seul formulaire** à la fois.
- Quand l’utilisateur **est authentifié** : masquer **Connexion** et **Inscription**, et afficher un onglet **Déconnexion** (et uniquement la zone de déconnexion).

Le comportement doit rester volontairement simple et pragmatique.

## Format de sortie

Modifier uniquement les fichiers suivants :

- `public/index.html`
- `public/app.js`

Aucun nouveau fichier, aucune librairie, aucun framework.

## Contraintes

- Ne pas ajouter de pages : on reste sur une **page unique**.
- Ne pas changer le design system : **Tailwind via CDN uniquement**, réutiliser les classes déjà présentes (palette `slate`, bordures, etc.).
- Ne pas introduire de nouveaux composants “fantaisie” (pas de modals, pas d’animations, pas de toasts supplémentaires).
- Ne pas implémenter d’autres tâches du TODO (ex: ne pas traiter `F02/F03/F04` ici), sauf si c’est strictement nécessaire pour `F06`.
- La logique doit être **compréhensible pour débutant** : petites fonctions, pas de magie.

## Contexte technique

### UI actuelle

- La page affiche actuellement 3 sections successives : Register, Login, Logout.
- Le JS branche des listeners sur `#registerForm`, `#loginForm`, `#logoutButton`.
- L’UI ne gère pas de notion d’onglet ni d’état « connecté ».

Fichiers à consulter :

- `public/index.html`
- `public/app.js`

### Endpoints disponibles

Dans l’API actuelle, les routes existent :

- `POST /api/auth/register` → `201` + JSON user (sans session)
- `POST /api/auth/login` → `200` + JSON user + cookie `sid` (httpOnly)
- `POST /api/auth/logout` → `204` + suppression du cookie

Note importante : le cookie `sid` est **httpOnly**, donc le frontend ne peut pas le lire via `document.cookie`.

## Approche recommandée (à suivre)

1. Ajouter une barre d’onglets en haut de la zone auth (au-dessus des sections), avec 2 boutons :

   - `Connexion`
   - `Inscription`

2. Structurer les 3 zones existantes (register/login/logout) pour pouvoir les montrer/cacher :

   - donner un `id`/attribut clair à chaque section (ou réutiliser ceux existants),
   - appliquer/retirer la classe Tailwind `hidden` selon l’onglet actif.

3. Ajouter un petit état UI côté JS :

   - `activeTab`: `"login" | "register" | "logout"`
   - `isAuthenticated`: booléen

4. Règles d’affichage :

   - si `isAuthenticated === false` : afficher les onglets Login/Register et masquer l’onglet Logout
   - si `isAuthenticated === true` : afficher uniquement l’onglet Logout (et la section logout), masquer Login/Register

5. Mettre à jour l’état **après actions** :

   - après un `login` réussi : `isAuthenticated = true` et basculer sur l’onglet Logout
   - après un `logout` réussi : `isAuthenticated = false` et basculer sur l’onglet Connexion

6. Initialisation au chargement :

   - Par défaut, partir sur `isAuthenticated = false` et `activeTab = "login"`.
   - Ne pas inventer de nouvel endpoint (`/api/auth/me`) dans cette tâche.
     - (Limite acceptée : si l’utilisateur recharge la page, l’UI revient par défaut sur Connexion même si une session existe encore côté serveur.)

7. Accessibilité minimale :
   - les boutons d’onglets doivent être de vrais `<button type="button">`.
   - indiquer visuellement l’onglet actif (ex: fond sombre/texte blanc comme les boutons existants, ou bordure), sans ajouter de nouvelles couleurs.

## Critères de validation

- [ ] La page affiche une barre d’onglets au-dessus des formulaires.
- [ ] En mode non connecté : les onglets **Connexion** et **Inscription** sont visibles et permettent d’afficher le bon formulaire.
- [ ] Après un login réussi : l’UI masque Connexion/Inscription et affiche **Déconnexion**.
- [ ] Après un logout réussi : l’UI revient à Connexion/Inscription (onglet Connexion actif).
- [ ] Aucune régression : register/login/logout continuent d’appeler les mêmes endpoints.
- [ ] Code simple : pas de framework, pas de refactor massif, uniquement le nécessaire.

## Points d’attention / cas limites

- Un logout peut répondre `204` sans body : le code doit rester robuste.
- En cas d’erreur login/logout : ne pas changer `isAuthenticated`.
- Garder `setStatus(...)` tel quel (tu peux l’appeler, mais ne le refonds pas).
