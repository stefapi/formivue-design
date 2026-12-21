## Brouillon, aperçu et archive

`useDocumentProject` distingue le modèle sélectionné, le texte en cours d’édition et les documents appliqués. `useDocumentProject.choose` change la sélection. `useDocumentProject.edit` conserve le texte modifié, même pendant une saisie JSON incomplète. Appliquez le brouillon pour rendre la nouvelle définition utilisable, ou rétablissez-le avec `useDocumentProject.resetDraft`.

`useDocumentPreview.apply` compare la définition active aux documents reçus. Quand seule la donnée change, la session courante reçoit `replaceData` et peut signaler des conflits. Si la définition change, l’aperçu construit une autre session. Évitez donc de conserver une référence permanente à l’ancien formulaire dans un panneau voisin.

`useDocumentPreview.applyTranslations` réutilise les données exportées par la session courante pour appliquer les traductions. Si une valeur est encore invalide, corrigez-la avant de remplacer l’aperçu. `useDocumentPreview.clear` libère la session active quand le panneau se ferme.

## Reprendre un projet

`stringifyDocumentProject` reçoit le canevas et l’état d’édition. Utilisez `parseDocumentProject` pour vérifier le format et la version avant de remplacer un projet ouvert. Si le projet contient des extensions métier, fournissez leurs validateurs. Pour un simple écran de saisie, livrez la variante exportée sans transporter les brouillons.
