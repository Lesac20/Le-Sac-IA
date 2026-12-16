# Le Sac v0.3.5-dev — préversion temporaire

**Statut : préversion de développement (prerelease).** Cette version est le nom de développement de la future v0.4 ; elle n'est pas la v0.3 officielle et ne la remplace pas.

## Contenu
- Première base du backend FastAPI pour préparer les comptes.
- Identifiant privé, mot de passe et pseudonyme public séparé.
- E-mail facultatif et préférences distinctes de notifications de sécurité et de newsletter.
- Hachage Argon2 des mots de passe et sessions HTTP-only.
- Premiers endpoints de stockage des conversations associés à un compte.
- Interface expérimentale de connexion et d'inscription.
- Durcissement de la validation de l'origine des requêtes modifiant les données et limite de taille des conversations.

## À savoir avant de tester
- Le backend n'est pas déployé ; l'adresse de l'API n'est pas configurée.
- La connexion, la création de compte et la synchronisation ne sont donc pas opérationnelles sur le site public.
- Aucun e-mail n'est envoyé ; les recommandations et Add-on Vote ne sont pas encore implémentés.
- Cette préversion n'a pas passé une revue de sécurité complète. Ne crée pas de compte réel et n'utilise pas de mot de passe réutilisé.
- La v0.3 officielle sera publiée séparément après finalisation.

## Tester le code
Branche de développement : `v0.4.0-dev`.
