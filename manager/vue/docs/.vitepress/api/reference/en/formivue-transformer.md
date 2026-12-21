## Choose a conversion

`transformToSchema` looks for a `Form` root and traverses `Field` children. It separates layout from schema. Property keys come from the field name or its ID when unnamed. For an empty export check the root name. If one field overwrites another, check their names within the same object.

`transformToTreeNode` reconstructs nodes from an export. The `x-designable-id` values recover canvas identity. In an array the first child represents the `items` template. On a round trip, check the template’s children and the order of the other properties too.

`transformToFormDocuments` starts with the tree. `splitFormSchema` starts with an existing export. Both separate presentation, data schema and values. For three existing files, pass their text to `parseFormDocuments` under `ui`, `dataSchema` and `data`. `stringifyFormDocuments` does the reverse.

## Compile or open a session

`compileFormDocuments` checks nodes and bindings against the schema. Pass `hasComponent` to check available names and `contracts` for specialized components. A missing path, incompatible type and unregistered component require different fixes. Read the diagnostic path and code before changing JSON.

`createFormDocument` adds values and creates a live session. Pass `form` to `FormProvider`, `formProps` to the layout and `schema` and `scope` to `SchemaField`. To change language, use `session.setLocale` and read the updated schema. Export validated data before disposing the session.

`assertSafeDocumentUi` checks rendering metadata on import. An `untrusted_rendering` error calls for examining the reported property. Keep the default restrictions for external files. The application controlling content provenance owns the `trusted` decision.

## Evolve multiple variants

`createFormDocumentProject` establishes a shared baseline. `createFormDocumentVariant` returns an updated project, so retain its result. `exportFormDocumentVariant` materializes the three documents of a named variant. On rename, check nested properties, column bindings and previously entered values in each variant.

`createExtensionRegistry` collects design components, rendering components, editors and contracts separately. Duplicate names in the same registry cause an error. Add either a specialized family or the bundle containing it. Share that extension choice between import and compilation.
