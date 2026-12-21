## Ajouter le champ et ses réglages

`richTextDesigner` regroupe le composant du canevas, la section de propriétés et la source de palette. Ajoutez l’extension au registre du designer. Si vous assemblez les entrées manuellement, incluez `RichTextDesignerComponents` et `RichTextSettingsSections`. Le nom `RichText` déclenche la section dédiée.

Les réglages sont stockés sous `x-component-props`. `toolbar` contrôle la visibilité de la barre et `toolbarItems` son contenu. `minHeight` concerne le rendu. `showCount` et `maxLength` concernent la saisie. Relisez ces clés dans le JSON après export pour distinguer un réglage absent d’un problème de chargement du composant.

## Vérifier les modes d’affichage

Le canevas sert à configurer le contrôle. Montez le registre de texte riche dans l’application d’exécution pour tester l’édition. Saisissez un paragraphe contenant un lien, sauvegardez puis rouvrez le document en consultation. Vérifiez le texte et les marques de mise en forme après ce cycle.
