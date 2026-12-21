## Où créer le formulaire

`FormProvider` expose l’instance à tous les descendants du même sous-arbre. Créez-la une fois dans `setup` pour que le rendu conserve champs et messages. La fabrique `createForm` exportée par cette bibliothèque applique `markRaw`. Celle de `@formivue/core` convient également si vous conservez l’instance hors d’un objet réactif Vue.

`useForm` renvoie une référence Vue. Dans le script, utilisez `formRef.value`. Le slot de `FormConsumer` reçoit directement le modèle sous la clé `form`. Pour conserver un modèle partagé en quittant une étape, `retain` empêche le fournisseur d’appeler son démontage automatique. L’hôte devient responsable de sa libération finale.

## Relier le schéma aux contrôles

`createSchemaField` reçoit une table de composants. Ses clés doivent correspondre aux noms de `x-component` et `x-decorator`, y compris la casse. Réutilisez le composant `SchemaField` retourné pour plusieurs données en plaçant chaque rendu sous son propre fournisseur. Une valeur présente sans contrôle visible invite à vérifier le registre puis le mode d’affichage du champ.

`connect` compose des adaptations autour d’un contrôle Vue. Utilisez `mapProps` pour traduire les propriétés du champ dans le vocabulaire du contrôle, par exemple sa source de choix. `mapReadPretty` fournit le composant de consultation. Testez ce rendu avec une valeur vide puis avec une valeur dont le libellé diffère du code stocké.

`useField` donne accès au modèle actif et `useFieldSchema` à sa définition. Dans un contrôle répété, lisez ces références au moment de l’action. Une adresse capturée au montage peut désigner une autre ligne après un déplacement. Pour un composant qui lit directement l’état observable dans son rendu, utilisez `observer` de `@formivue/reactive-vue`.
