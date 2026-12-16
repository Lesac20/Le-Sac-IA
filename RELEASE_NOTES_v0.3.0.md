# Le Sac v0.3.0 — Conversations et conversion de versions

Cette version introduit les premières briques de gestion durable des conversations.

## Nouveautés
- Historique des conversations récentes conservé sur l'appareil.
- Conversion d'une conversation entre v0.2.0 et v0.3.0.
- Relecture chronologique activée par défaut, désactivable dans les paramètres avancés.
- Conservation des messages et réponses originaux.
- Journal des conversions.
- Export et import JSON des conversations et connaissances.
- Reconnaissance améliorée de quelques questions sur l'identité de Le Sac.

## À savoir
La relecture reconstruit le contexte dans l'ordre chronologique, mais ne relance pas les recherches et ne remplace pas les anciennes réponses. Les moteurs v0.2 et v0.3 ne sont pas encore des moteurs indépendants : la version sélectionnée et le contexte de relecture sont enregistrés pour préparer cette architecture.

Les données sont stockées localement dans le navigateur. Elles restent consultables hors ligne sur le même appareil. La recherche Wikipédia nécessite une connexion Internet.

Aucun compte ni synchronisation serveur n'est encore disponible. Les conversations privées ne sont pas publiées dans le dépôt GitHub. Un futur système de compte nécessitera un backend privé sécurisé.

## Test
Ouvrir https://lesac20.github.io/Le-Sac-IA/
Pour transférer les données vers un autre appareil : Menu debug → Exporter mes données, puis importer le fichier JSON sur l'autre appareil.

## Limites connues
- Pas encore de véritable modèle neuronal entraîné.
- Pas de comptes utilisateurs ni de synchronisation cloud.
- Les versions historiques ne disposent pas encore de moteurs isolés.
- La mémoire locale n'entraîne pas le modèle.
