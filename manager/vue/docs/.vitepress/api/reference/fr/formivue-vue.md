## Concevoir un composant configurable

`createFieldSchema` assemble les réglages d’un champ de données. Le premier argument précise les réglages propres au composant et le deuxième ceux du décorateur. Utilisez `createVoidFieldSchema` pour une carte ou un titre qui ne doit pas introduire de valeur. Ces fabriques décrivent le formulaire de propriétés présenté au concepteur.

Pour une option comme le texte indicatif d’une saisie, suivez son trajet depuis l’éditeur vers `x-component-props.placeholder`. Modifiez le texte, exportez le canevas et rechargez le JSON après sérialisation. Vérifiez ensuite que le registre de rendu contient le même nom de contrôle.

## Vérifier les conteneurs

`ArrayCards` et `ArrayTable` possèdent un modèle de ligne. Placez les contrôles de saisie dans ce modèle et distinguez les commandes de liste des commandes de ligne. Testez au moins deux lignes de valeurs différentes. Un conteneur vide ne permet pas de vérifier les adresses des champs ni la conservation des valeurs au déplacement.
