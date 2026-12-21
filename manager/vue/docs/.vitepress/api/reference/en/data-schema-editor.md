## Distinguish a constraint from a value

`DataSchemaEditor` receives the schema in `modelValue`. Store the object emitted by `update:modelValue` in the definition draft. To require `city` in an object, include its name in the parent’s `required` array. Put `minLength` on the property itself to set a minimum length.

`DataValuesEditor` edits sample values. After a type change, check existing data. The string `"12"` remains a string even when the schema now expects a number. Correct the data and recompile form bindings before saving the variant.

## Maintain references

`dataSchemaSessionAdapter` supports structured editing with a draft. Provide resources for referenced schemas and known UI dependencies. On rename, review dependent fields before deleting the old path. `jsonValueAdapter` is appropriate for editing ordinary JSON values.
