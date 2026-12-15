# Le Sac — v0.2.0

**Le Sac** est un projet expérimental d'assistant conversationnel imaginé et développé par Lesac20, avec une assistance au développement par ChatGPT (OpenAI).

## Nouveautés de la v0.2

- Réponses conversationnelles simples pour les salutations, les remerciements et la présentation de Le Sac.
- Routage entre conversation, recherche documentaire et mémoire locale.
- Le Sac ne lance plus une recherche Wikipédia pour chaque message.
- Le menu debug indique le mode utilisé.
- La mémoire locale de la v0.1 est conservée.

## Fonctionnement actuel

1. Les messages sociaux courants sont traités par le moteur conversationnel à règles.
2. Les questions factuelles peuvent déclencher une recherche Wikipédia en français.
3. Les informations trouvées sont sauvegardées dans le stockage local du navigateur.
4. Une connaissance sauvegardée peut être retrouvée lors d'une question ultérieure.

## Limites importantes

- Le moteur conversationnel est actuellement basé sur des règles et des motifs de texte. Il ne comprend pas encore librement le langage comme un grand modèle de langage.
- La recherche utilise Wikipédia uniquement. Une recherche dans une seule source n'est pas une vérification croisée.
- La mémoire est stockée dans le `localStorage` : elle reste dans ce navigateur et sur cet appareil.
- La mémoire ne modifie pas les poids du réseau neuronal.
- Aucun modèle neuronal n'est encore entraîné. Le futur modèle sera initialisé aléatoirement puis entraîné depuis zéro.
- Il n'y a pas encore de comptes, de backend privé, de synchronisation ou de véritable mémoire multi-utilisateur.

## Prochaines étapes envisagées

1. Améliorer la compréhension des intentions et du contexte de conversation.
2. Ajouter une recherche multi-sources avec provenance et niveau de confiance.
3. Construire une mémoire structurée et consultable.
4. Développer puis entraîner le modèle neuronal depuis zéro.
5. Ajouter un backend sécurisé avant les comptes et les données partagées.

## Crédits

- **Créateur et développeur du projet :** Lesac20.
- **Assistance à la conception et au développement :** ChatGPT (OpenAI).

## Licence

Tous droits réservés. Voir [LICENCE.md](LICENCE.md).
