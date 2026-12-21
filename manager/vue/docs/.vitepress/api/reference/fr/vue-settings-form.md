## Comment un réglage atteint le canevas

`SettingsForm` lit le nœud sélectionné dans le contexte du designer. Le schéma de propriétés détermine les champs visibles, et `components` associe le nom d’un éditeur à son composant Vue. Pour ajouter une propriété, déclarez son chemin sur le nœud, enregistrez l’éditeur et vérifiez que la modification atteint `node.props`.

`profile` filtre les réglages présentés. Si un éditeur existe dans le registre mais n’apparaît pas, comparez les profils puis les conditions des sections pour ce type de nœud. Le fait de masquer un réglage ne supprime pas sa valeur déjà enregistrée. Vérifiez le JSON lorsqu’un style semble persister.

## Installer un éditeur facultatif

`provideCodeEditor` installe une extension sur une application Vue. `useCodeEditor` retrouve celle de l’application courante et peut renvoyer `null`. `getEditorLoader` donne accès au chargeur partagé. Pour rendre le panneau utilisable dans une configuration légère, prévoyez un mode de saisie sans Monaco et testez les deux configurations.
