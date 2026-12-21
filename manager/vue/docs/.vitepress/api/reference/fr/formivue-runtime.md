## Résoudre un composant au rendu

`Materials` associe les noms sérialisés aux contrôles et décorateurs Vue. Donnez cette table à `createSchemaField`. Dans un export du canevas, passez `form` à `Materials.FormLayout` et fournissez une instance du moteur à `FormProvider`. Les réglages de mise en page ne contiennent ni valeurs ni méthodes de validation.

Si le champ s’affiche sans libellé, vérifiez `x-decorator` et la présence de `FormItem`. Si le contrôle manque entièrement, comparez `x-component` aux clés disponibles. Un contrôle d’une famille avancée nécessite son propre registre même si le designer sait déjà l’afficher.

## Préserver l’identité des lignes

`createArrayRowKeys` renvoie une fonction à conserver pendant toute la durée de vie de la liste. Elle associe les objets à leur identité brute et distingue les occurrences répétées. Les primitives reçoivent une clé de position. Recréer cette fonction à chaque rendu perd la correspondance entre les objets et les clés précédentes.

`ArrayBase` fournit le contexte de la liste et `ArrayBaseItem` celui de la ligne. Dans une commande personnalisée, récupérez l’indice courant avec `useIndex` au moment de l’action. Après un déplacement puis une suppression, vérifiez que le libellé, les erreurs et la valeur appartiennent toujours au même enregistrement.
