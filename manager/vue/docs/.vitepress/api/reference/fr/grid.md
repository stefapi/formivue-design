## Mesurer un conteneur réel

`Grid` calcule une disposition à partir de la largeur du conteneur et de ses enfants directs. Instanciez la grille avec les contraintes de colonnes puis appelez `grid.connect` une fois l’élément monté. Tant que la largeur est nulle, `templateColumns` est une chaîne vide. Si un onglet démarre masqué, contrôlez la mesure après son ouverture.

`columnGap` consomme une partie de la largeur disponible entre deux colonnes. À 620 pixels, trois colonnes de 200 pixels avec deux espacements de 16 exigent 632 pixels. Si la grille passe à deux colonnes, vérifiez d’abord les espacements puis les contraintes `minWidth`, `maxColumns` et les valeurs actives pour le seuil courant.

## Consommer les mesures

`onInitialized` concerne la première disposition. Utilisez `onDigest` pour relire les colonnes après recalcul. Si vous gérez le DOM, appliquez `grid.templateColumns` à la propriété CSS correspondante et gardez les espacements cohérents. Conservez la fonction renvoyée par la connexion pour libérer les observateurs quand le conteneur change.
