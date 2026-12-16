# Le Sac — v0.3.1

**Le Sac** est un projet expérimental d'assistant conversationnel imaginé et développé par Lesac20, avec une assistance au développement par ChatGPT (OpenAI).

## v0.3.1 — Final Bug Fix (FBF)

- Correction du menu debug : il s'ouvre désormais en panneau superposé, sans être repoussé hors de l'écran par la grille.
- Correction de la conversion de conversation : suppression de la lecture d'une ancienne case à cocher qui n'existe plus et qui faisait planter la confirmation.
- Version de l'interface et du moteur portée à v0.3.1.
- Aucun compte utilisateur n’est requis en v0.3.1.\n- Ajout de codes de sauvegarde/restauration de conversation (format LS1).\n- La navigation mobile ouvre maintenant la barre latérale complète : nouvelle conversation, sauvegarde, chargement, historique, debug et versions.\n- Ajout de la v0.1.0 et de la v0.3.0 dans la liste des versions de conversion.\n- La v0.3.1 reste une version de travail FBF, pas une release définitive.

## v0.4.0 — développement (branche `v0.4.0-dev`)

La première base du système de comptes est en cours de préparation dans cette branche, sans remplacer la version publique v0.3.1.

- Identifiant privé + mot de passe, pseudonyme public séparé.
- Adresse e-mail facultative.
- Préférences séparées pour les e-mails de sécurité et la newsletter, désactivable.
- API FastAPI avec hachage Argon2, sessions HTTP-only et stockage PostgreSQL privé.
- Premiers endpoints de stockage de conversations par compte.
- Interface de connexion et d'inscription en préparation.

**Important :** le serveur API n'est pas encore déployé, `config/api.json` ne contient aucune URL, les e-mails ne sont pas envoyés et la synchronisation de l'interface n'est pas encore branchée. Cette branche est une version de développement et ne doit pas être présentée comme une v0.4.0 prête au public.

Voir [backend/README.md](backend/README.md) pour les prérequis, les variables secrètes et les limites de sécurité restantes.

## Nouveautés de la v0.3.0
- Conversations récentes conservées localement et rouvertes après rechargement.
- Chaque conversation garde sa version déclarée.
- Conversion entre v0.2.0 et v0.3.0.
- Relecture chronologique activée par défaut, désactivable dans les paramètres avancés.
- Conservation de l'historique original et journal des conversions.
- Export/import JSON des conversations et connaissances.
- Reconnaissance améliorée de quelques questions sur l'identité de Le Sac.

## Codes de sauvegarde\nLe code LS1 encode l’historique d’une conversation pour le transférer ou le restaurer sans compte. Il s’agit d’un encodage, pas d’un chiffrement : toute personne qui possède le code peut accéder au contenu. Ne le partage pas publiquement.\n\n## Relecture et conversion
La relecture reconstruit un contexte chronologique à partir des messages existants. Elle ne relance pas les recherches Internet et ne génère pas de nouvelles réponses à la place des anciennes. Les messages et réponses originaux restent visibles et enregistrés.

**Limite de cette version :** les moteurs v0.2 et v0.3 ne sont pas encore deux modèles indépendants empaquetés. Le sélecteur conserve la version choisie et prépare le contexte de relecture, mais les futures versions devront fournir leurs moteurs historiques séparés pour reproduire exactement leur comportement.

## Mémoire et sauvegardes
- Conversations et connaissances enregistrées dans le stockage local du navigateur (localStorage).
- Export JSON et import avec fusion des données.
- L'historique déjà enregistré reste consultable hors ligne sur le même appareil.
- La recherche Wikipédia nécessite Internet.
- Pas encore de comptes ni de synchronisation entre appareils.

Les conversations privées ne sont **pas** envoyées dans ce dépôt GitHub public. Un futur système de comptes devra utiliser un backend privé avec authentification et règles d'accès. GitHub peut héberger le code et une base de connaissances publique vérifiée, mais ne doit pas servir de stockage public pour les conversations personnelles.

## Moteur conversationnel
Le moteur reste basé sur des règles simples et des motifs de texte. Il ne s'agit pas encore d'un modèle neuronal entraîné depuis zéro. La mémoire de connaissances n'entraîne pas automatiquement les poids du futur modèle.

## Limites importantes
- Pas de modèle neuronal entraîné.
- Recherche documentaire Wikipédia uniquement, sans vérification croisée.
- Mémoire locale à l'appareil, sans compte ni synchronisation serveur.
- Les moteurs historiques v0.2 et v0.3 ne disposent pas encore de runtimes isolés.
- Le prototype n'est pas conçu pour stocker des informations sensibles.

## Crédits
- **Créateur et développeur du projet :** Lesac20.
- **Assistance à la conception et au développement :** ChatGPT (OpenAI).

## Licence
Tous droits réservés. Voir LICENCE.md.
