// Explain behavior that is not conveyed by a signature.
const guidance = {
  Form: [
    'Obtain the instance from createForm(). Share it with the fields and the Vue provider for one form.',
    'Récupérez l’instance avec createForm(). Partagez-la entre les champs et le fournisseur Vue d’un même formulaire.',
  ],
  Field: [
    'Use form.createField({ name }) for a single value. Its path selects the value in form.values.',
    'Utilisez form.createField({ name }) pour une valeur simple. Son chemin désigne la valeur dans form.values.',
  ],
  ArrayField: [
    'Use form.createArrayField({ name }) for repeated rows. Use its methods to keep row values and field addresses together.',
    'Utilisez form.createArrayField({ name }) pour des lignes répétées. Ses méthodes maintiennent la correspondance entre valeurs et adresses des champs.',
  ],
  ObjectField: [
    'Create a group with form.createObjectField({ name }). Its child values are properties of the same object.',
    'Créez un groupe avec form.createObjectField({ name }). Les valeurs des enfants sont des propriétés du même objet.',
  ],
  VoidField: [
    'Use form.createVoidField({ name }) for layout. Its children keep the data path of the enclosing group.',
    'Utilisez form.createVoidField({ name }) pour la mise en page. Ses enfants conservent le chemin de données du groupe englobant.',
  ],
  Query: [
    'Obtain a query from form.query(pattern). Use take() for one field or map() for all matches.',
    'Obtenez une requête avec form.query(pattern). Utilisez take() pour un champ ou map() pour toutes les correspondances.',
  ],
  'form.createField': [
    'Register a field and return its model. Supply name relative to basePath when placing a field inside a group.',
    'Enregistre le champ et renvoie son modèle. Dans un groupe, donnez un nom relatif au chemin basePath.',
  ],
  'form.setValuesIn': [
    'Write a value at the given data path. Read it again with getValuesIn using the same path.',
    'Écrit une valeur au chemin donné. Relisez-la avec getValuesIn en utilisant le même chemin.',
  ],
  'form.setInitialValuesIn': [
    'Set the reset value for a path. Use setValuesIn to edit the current value.',
    'Définit la valeur de réinitialisation pour un chemin. Utilisez setValuesIn pour modifier la valeur courante.',
  ],
  'form.setFieldState': [
    'Select fields by pattern and apply a partial state or a callback to each match.',
    'Sélectionne les champs par motif et applique un état partiel ou un rappel à chaque correspondance.',
  ],
  'form.validate': [
    'Await validation before proceeding. Omit the pattern to validate all fields. Handle rejected validation in the caller.',
    'Attendez la fin de la validation. Omettez le motif pour contrôler tous les champs. Traitez le rejet de la promesse dans le code appelant.',
  ],
  'form.submit': [
    'Validate the form, then call onSubmit with the values. The promise carries the submission result.',
    'Valide le formulaire puis appelle onSubmit avec les valeurs. La promesse transmet le résultat de la soumission.',
  ],
  'form.subscribe': [
    'Keep the returned numeric identifier and pass it to unsubscribe when leaving the view.',
    'Conservez l’identifiant numérique retourné et passez-le à unsubscribe en quittant la vue.',
  ],
  'form.addEffects': [
    'Group subscriptions under a stable ID. Pass that ID to removeEffects to stop the group.',
    'Regroupe les abonnements sous un identifiant stable. Passez-le à removeEffects pour désabonner le groupe.',
  ],
  'arrayField.move': [
    'Move a row between zero-based indices. Await the operation before reading fields at the destination.',
    'Déplace une ligne entre deux indices comptés à partir de zéro. Attendez la fin du déplacement avant de lire les champs à destination.',
  ],
  'arrayField.remove': [
    'Remove the row at index. Rows after it move up one position.',
    'Supprime la ligne à l’indice indiqué. Les lignes suivantes remontent d’une position.',
  ],
  'query.take': [
    'Return the first matching field, or undefined if none matches. A getter can project a single property.',
    'Renvoie le premier champ trouvé ou undefined en l’absence de correspondance. Un rappel permet d’en extraire une propriété.',
  ],
  'grid.connect': [
    'Call after mounting the container. Call the returned cleanup function when removing it.',
    'Appelez cette méthode après le montage du conteneur. Exécutez la fonction de nettoyage renvoyée lors du démontage.',
  ],
  'flow.next': [
    'Validate the current step before advancing. Check the returned boolean before updating the view.',
    'Valide l’étape actuelle avant de passer à la suivante. Vérifiez le booléen retourné avant d’actualiser la vue.',
  ],
  'flow.finish': [
    'Run the completion callback on the final step after validation. The promise resolves to false if completion is blocked.',
    'Exécute le rappel de fin à la dernière étape après validation. La promesse renvoie false si le parcours ne peut pas se terminer.',
  ],
  'workflow.submit': [
    'Pass the requester identifier and current values. Save the new state before asking for a decision.',
    'Passez l’identifiant du demandeur et les valeurs courantes. Sauvegardez le nouvel état avant de solliciter une décision.',
  ],
  'workflow.snapshot': [
    'Serialize the result for storage. Use restoreWorkflow with the saved snapshot to resume the request.',
    'Sérialisez le résultat pour le conserver. Passez la sauvegarde à restoreWorkflow pour reprendre la demande.',
  ],
  'schema.toJSON': [
    'Export a plain schema for serialization. Pass false to omit nested schemas.',
    'Exporte un schéma simple à sérialiser. Passez false pour omettre les sous-schémas.',
  ],
  'schema.mapProperties': [
    'Visit each property in display order. The callback receives the child schema, its key and its position.',
    'Parcourt les propriétés dans l’ordre d’affichage. Le rappel reçoit le schéma enfant, sa clé et sa position.',
  ],
  'engine.getCurrentTree': [
    'Read the active canvas root. Pass it to transformToSchema to export the current layout.',
    'Lit la racine du canevas actif. Passez-la à transformToSchema pour exporter la mise en page courante.',
  ],
  'treeNode.serialize': [
    'Return a plain tree description that can be supplied to from() when reopening the canvas.',
    'Renvoie une description de l’arbre à passer à from() pour rouvrir le canevas.',
  ],
  'session.exportDocuments': [
    'Read the current UI, data schema and edited values before disposing the session.',
    'Récupère l’interface, le schéma de données et les valeurs modifiées avant la fermeture de la session.',
  ],
}
export function usageNote(name, fr) {
  return Object.hasOwn(guidance, name) ? guidance[name][fr ? 1 : 0] : undefined
}
