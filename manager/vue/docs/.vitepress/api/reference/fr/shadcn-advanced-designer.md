## Constituer une palette cohérente

`createAdvancedExtension` regroupe les familles demandées. Chaque clé de composant doit avoir un équivalent de rendu et un contrat de données. La fabrique vérifie ces correspondances et les doublons. Pour une saisie de mots-clés, partez de la famille `inputs` puis ajoutez seulement les familles nécessaires au formulaire.

`AdvancedDesignerComponents` expose les composants du canevas. `AdvancedSources` organise les éléments à insérer. Si un contrôle peut être ouvert dans un fichier importé mais manque dans la palette, vérifiez son groupe de sources. Si le dépôt produit un espace vide, vérifiez le registre de conception.

## Tester une modification de propriété

Pour un changement de sélection simple à multiple, comparez le réglage du canevas, la valeur par défaut et la forme de la donnée dans chaque variante. Une valeur existante peut nécessiter une migration en tableau. Recompilez avec les contrats de la famille avant de tester le composant publié.
