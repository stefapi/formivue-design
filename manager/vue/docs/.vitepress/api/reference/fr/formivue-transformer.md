## Choisir une conversion

`transformToSchema` recherche la racine `Form` et parcourt les enfants `Field`. Il sépare la mise en page et le schéma. Les clés des propriétés viennent du nom du champ ou de son identifiant à défaut. Si l’export est vide, vérifiez le nom de la racine. Si deux champs se remplacent, vérifiez leurs noms dans le même objet.

`transformToTreeNode` reconstruit les nœuds depuis un export. Les identifiants `x-designable-id` rétablissent l’identité du canevas. Dans un tableau, le premier enfant représente le modèle `items`. Lors d’un aller-retour, vérifiez aussi les enfants du modèle et l’ordre des autres propriétés.

`transformToFormDocuments` part de l’arbre. `splitFormSchema` part d’un export existant. Les deux permettent de séparer interface, schéma de données et valeurs. Pour charger trois fichiers déjà séparés, fournissez leur texte à `parseFormDocuments` sous les clés `ui`, `dataSchema` et `data`. `stringifyFormDocuments` effectue la conversion inverse.

## Compiler ou ouvrir une session

`compileFormDocuments` vérifie les nœuds et leurs liaisons contre le schéma. Fournissez `hasComponent` pour contrôler les noms disponibles et `contracts` pour les composants spécialisés. Un chemin manquant, un type incompatible et un composant absent demandent des corrections différentes. Consultez le chemin et le code du diagnostic avant de modifier le JSON.

`createFormDocument` ajoute les valeurs et crée une session vivante. Donnez `form` à `FormProvider`, `formProps` à la mise en page, `schema` et `scope` à `SchemaField`. Pour changer de langue, utilisez `session.setLocale` puis relisez le schéma. Exportez les données validées avant de libérer la session.

`assertSafeDocumentUi` vérifie les métadonnées de rendu à l’import. Une erreur `untrusted_rendering` demande d’examiner la propriété signalée. Gardez les restrictions par défaut pour les fichiers externes. Le choix `trusted` appartient à l’application qui contrôle la provenance du contenu.

## Faire évoluer plusieurs variantes

`createFormDocumentProject` fixe une base commune. `createFormDocumentVariant` retourne un projet enrichi, donc conservez le résultat. `exportFormDocumentVariant` matérialise les trois documents d’une variante nommée. Lors d’un renommage, contrôlez les propriétés imbriquées, les liaisons de colonnes et les valeurs déjà saisies dans chaque variante.

`createExtensionRegistry` rassemble séparément composants de conception, composants de rendu, éditeurs et contrats. Les doublons de noms dans un même registre provoquent une erreur. Ajoutez soit une famille spécialisée, soit l’ensemble qui l’inclut. Partagez le même choix d’extensions entre l’import et la compilation.
