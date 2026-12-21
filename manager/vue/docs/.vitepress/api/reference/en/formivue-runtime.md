## Resolve a component at render time

`Materials` maps serialized names to Vue controls and decorators. Pass this map to `createSchemaField`. For a canvas export, pass `form` to `Materials.FormLayout` and supply an engine instance to `FormProvider`. Layout settings contain neither values nor validation methods.

If a field renders without a label, check `x-decorator` and the presence of `FormItem`. If the control is missing entirely, compare `x-component` to available keys. An advanced control needs its own registry even if the designer already displays it.

## Preserve row identity

`createArrayRowKeys` returns a function to keep for the lifetime of the list. It associates objects with their raw identity and distinguishes repeated occurrences. Primitives receive positional keys. Recreating the function during each render loses the association between objects and their earlier keys.

`ArrayBase` provides list context and `ArrayBaseItem` provides row context. In a custom command, read the current index from `useIndex` at action time. After a move followed by deletion, check that label, errors and value still belong to the same record.
