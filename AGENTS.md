# Exemple de serveur express minimal

Ce projet a pour objectif de fournir un exemple minimal et pédagogique d’application réalisée uniquement avec Express (et non avec NestJS).

Il doit mettre en œuvre les éléments suivants :

- une API exposant une ressource (articles)
- une authentification basée sur cookies + identifiant de session (création de compte, login, logout)
- un frontend statique, sans framework : HTML + JavaScript, avec TailwindCSS chargé via CDN

Le site statique doit rester volontairement simple et pragmatique, et contenir uniquement le nécessaire pour un workflow d’authentification (créer un utilisateur, se connecter, se déconnecter).

La liste des utilisateurs ne doit pas être exposée par l’API (aucun endpoint de type `GET /api/users`).

La liste des articles ne doit être accessible que pour un utilisateur authentifié.

Le backend doit pouvoir etre lance en mode RAM (stockage en RAM) ou en mode MariaDB (stockage en BDD MariaDB)

## Contraintes

- parle le francais ACADEMIQUE, pas le francais "inclusif"
