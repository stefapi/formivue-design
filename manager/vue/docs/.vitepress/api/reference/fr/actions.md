## Préparer la commande

`parseActionDocument` vérifie la structure de la séquence. `createActionRegistry` relie chaque type de commande à un gestionnaire fourni par l’hôte. Un deuxième enregistrement du même type est refusé. Pour une action partagée, chargez également la bibliothèque avec `parseActionLibrary` et vérifiez que les paramètres transmis correspondent aux entrées déclarées.

`createActionEngine` fournit `check` et `dispatch`. Contrôlez la disponibilité pour la cible affichée, puis transmettez au déclenchement la cible, la lecture des données et la charge utile de l’événement. Attendez la réponse et vérifiez son `status`. Une commande refusée ou annulée peut fournir un résultat sans lever d’exception.

## Que faire d’un deuxième clic

`actionPolicies` permet de choisir le traitement des appels concurrents pour la même cible. Avec `drop` par défaut, le second appel reçoit `busy`. `queue` attend la fin des appels précédents dans la limite de la file. `restart` demande leur annulation. `parallel` autorise le recouvrement. Pour une recherche, transmettez le signal d’annulation au transport et vérifiez que le résultat est encore actuel avant toute écriture.

`cancel` vise une cible. `dispose` annule l’ensemble des traitements du moteur et empêche de nouvelles exécutions. Une requête déjà reçue par un serveur peut avoir produit ses effets. Pour une création de commande, prévoyez également une protection contre les doublons côté service.
