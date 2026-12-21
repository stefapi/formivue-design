## Utiliser un contrôle sans moteur de formulaire

Les primitives Vue s’utilisent directement dans un composant hôte. `Button` reçoit son libellé dans le slot par défaut. Utilisez `type` pour la variante visuelle et `size` pour la taille. L’hôte fournit le gestionnaire de clic et reste responsable de désactiver les commandes pendant une sauvegarde.

`FormLayout` fournit les réglages de présentation aux éléments descendants. `FormItemBase` permet de présenter le libellé et le contrôle ensemble. La source des valeurs et les règles de validation restent dans l’application. Pour obtenir la liaison automatique à un schéma, choisissez les adaptateurs de `@formivue-design/formivue-runtime`.

## Injecter le transport

`HttpTransportKey` permet de fournir un transport par application ou sous-arbre. `useHttpTransport` peut retourner `undefined` si aucun ancêtre ne l’a installé. Dans un aperçu local, injectez une réponse simulée et vérifiez que le contrôle gère aussi l’absence de transport avant d’activer une recherche distante.
