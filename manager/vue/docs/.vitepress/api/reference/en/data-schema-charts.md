## Chart read contract

`chartDocumentContracts` describes charts as `void` nodes. They read through `bindings.rows` and create no input value. For example, to visualize the `sales` array use `/sales` as `bindings.rows.path` and declare row properties in the data schema.

Pass the extension to `createDocumentContractRegistry` and supply the registry during compilation. Resolution depends on chart properties. A series, dimension and filter can read different columns. Check every expected column, including those never displayed in a legend.

## Rename a column

Changing `revenue` to `turnover` may affect `series` keys and `filters` columns. Use project rename operations with the contracts enabled. Check the schema, row values, any `columnPaths` and the filtered result in each variant.
