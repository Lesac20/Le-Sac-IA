# Le Sac — v0.3.5-dev

**Le Sac** est un projet expérimental d'assistant conversationnel imaginé et développé par Lesac20, avec une assistance à la conception et au développement par ChatGPT (OpenAI).

## v0.3.5-dev — préversion de développement de la future v0.4

Cette préversion sert de terrain de développement pour les fonctionnalités prévues en v0.4. Elle ne constitue pas une version stable et ne remplace pas la future v0.3 officielle.

### Travail en cours
- Première base d'API FastAPI pour les comptes.
- Identifiant privé, mot de passe et pseudonyme public séparé.
- Adresse e-mail facultative et préférences distinctes pour les e-mails de sécurité et la newsletter.
- Hachage des mots de passe avec Argon2 et sessions par cookie HTTP-only.
- Premiers endpoints de stockage des conversations par compte.
- Interface expérimentale de connexion et d'inscription.

### Limites importantes
- L'API n'est pas déployée et l'interface n'est pas encore reliée à un serveur opérationnel.
- Aucune synchronisation de conversations n'est active.
- Aucun e-mail n'est envoyé : ni vérification, ni récupération de compte, ni newsletter, ni rapport Add-on Vote.
- Les recommandations, leur modération et les votes Add-on Vote ne sont pas encore implémentés.
- Le backend n'a pas encore passé une revue de sécurité complète et n'est pas prêt pour des comptes réels.
- Ne saisis pas de vrais mots de passe ni d'informations personnelles dans cette préversion.

## Historique des versions
- **v0.1** : première version publiée.
- **v0.3.0** : version publiée précédemment sur GitHub.
- **v0.3.1** : étape de travail FBF, non publiée comme version stable.
- **v0.3.5-dev** : préversion temporaire de développement de la future v0.4.
- **v0.3 officielle** : sera publiée séparément après finalisation et validation.
- **v0.4** : future version stable prévue avec les comptes et les fonctions associées.

## Code de sauvegarde LS1
Le code LS1 encode l'historique d'une conversation pour le transférer ou le restaurer sans compte. Il s'agit d'un encodage, pas d'un chiffrement : toute personne qui possède le code peut accéder au contenu. Ne le partage pas publiquement.

## Moteur conversationnel
Le moteur reste basé sur des règles simples et une recherche Wikipédia. Aucun modèle neuronal n'est encore entraîné. La mémoire factuelle locale n'entraîne pas automatiquement le modèle.

## Crédits
- **Créateur et développeur du projet :** Lesac20.
- **Assistance à la conception et au développement :** ChatGPT (OpenAI).

## Licence
Tous droits réservés. Voir [LICENCE.md](LICENCE.md).

Voir [backend/README.md](backend/README.md) pour les détails techniques et les limites de l'API.
