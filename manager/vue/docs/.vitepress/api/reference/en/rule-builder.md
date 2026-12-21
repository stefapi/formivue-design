## Prepare the field catalog

`RuleBuilder` takes a version `"1.0"` document and a `fields` array. Each entry identifies a path usable in conditions and actions. Its label can be freely translated. The path must match the one used by the engine. Supply a numeric type for amounts so the editor can offer suitable comparisons.

For a row calculation use paths in the row context such as `lines.*.quantity` and `lines.*.price`. For an order total choose an aggregate. Test two rows with different quantities to catch an accidental dependency on the first row.

## Move from draft to execution

Replace `modelValue` with the document from `update:modelValue`. Before applying it, check it with `validateRuleDocument` and the registry matching the editor’s extensions. For an action like `setRequired`, test the condition becoming false again. Provide an `else` branch when that state should be undone.
