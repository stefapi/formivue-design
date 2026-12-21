## Contrat de lecture des graphiques

`chartDocumentContracts` décrit les graphiques comme des nœuds `void`. Ils lisent les données à travers `bindings.rows` et ne créent pas de valeur de saisie. Par exemple, pour visualiser le tableau `sales`, utilisez `bindings.rows.path` égal à `/sales` et déclarez les propriétés des lignes dans le schéma de données.

Passez l’extension à `createDocumentContractRegistry` et fournissez le registre à la compilation. La résolution dépend des propriétés du graphique. Une série, une dimension et un filtre peuvent lire des colonnes différentes. Contrôlez toutes les colonnes attendues, même celles qui ne sont jamais affichées en légende.

## Renommer une colonne

Une modification de `revenue` en `turnover` peut affecter les clés de `series` et les colonnes de `filters`. Utilisez les opérations de renommage du projet avec les contrats actifs. Vérifiez le schéma, les valeurs des lignes, les éventuels `columnPaths` et le résultat filtré dans chaque variante.
