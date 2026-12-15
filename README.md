# Le Sac — v0.1.0

**Le Sac** est un projet expérimental d'assistant conversationnel développé depuis zéro par Lesac20.

## Ce que contient la v0.1

- Une interface de conversation responsive.
- Une recherche documentaire dans Wikipédia en français.
- La sauvegarde locale des informations trouvées.
- Un menu debug qui affiche les connaissances sauvegardées.
- La réutilisation simple d'une connaissance déjà mémorisée.

### Exemple

Question : « Où se situent les Alpes ? »

1. Le Sac recherche un article pertinent dans Wikipédia.
2. Il récupère le début de l'article et affiche une réponse sourcée.
3. Il enregistre l'information dans la mémoire locale du navigateur.
4. Le menu debug affiche la connaissance sauvegardée.

## Lancer le prototype

Le site est statique : ouvre `index.html` dans un navigateur connecté à Internet, ou publie la racine du dépôt avec GitHub Pages.

## Limites importantes de cette version

- Cette version utilise l'API publique de Wikipédia ; elle ne fait pas encore une recherche Google.
- La mémoire est stockée dans le `localStorage` du navigateur : elle reste sur cet appareil et dans ce navigateur.
- Le système de recherche documentaire n'est pas encore un modèle de langage.
- Aucun entraînement neuronal n'est encore effectué. Le futur modèle sera conçu et entraîné depuis une initialisation aléatoire, conformément à l'objectif du projet.
- Il n'y a pas encore de comptes, de serveur privé, ni de synchronisation entre appareils.
- Le menu debug est visible dans le prototype et n'est pas un panneau d'administration sécurisé.

## Architecture prévue ensuite

1. Améliorer la recherche et la vérification des sources.
2. Ajouter une mémoire structurée avec date, source et niveau de confiance.
3. Construire le modèle neuronal depuis zéro.
4. Ajouter un backend sécurisé avant les comptes et la mémoire partagée.

## Licence

Tous droits réservés. Voir [LICENCE.md](LICENCE.md).
