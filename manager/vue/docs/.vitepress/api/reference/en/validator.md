## Results and execution order

`validate` takes a value, a rule or list of rules and optional settings. Rules execute sequentially and each promise is awaited. The result groups messages under `error`, `warning` and `success`. Check `result.error?.length` before blocking progress. An empty array is truthy in JavaScript.

With `validateFirst`, the first **message** stops the loop, even if it is a warning. Put presence and syntax checks before a remote request, then ensure warnings do not hide a blocking check. At form level, `form.validate()` rejects the promise when errors exist.

## Reuse a rule

`registerValidateFormats` associates a name with a reusable regular expression. Use `registerValidateRules` for checks that depend on the value and context. Install registries at startup. `setValidateLanguage` changes shared configuration, so avoid switching languages across concurrent asynchronous operations.

`zodValidator` adapts a field schema from the `@formivue/validator/zod` subpath. It calls `safeParse` and returns the first Zod message. For an entire address, attach the object schema to the group or select the corresponding subschema for each control. Use a dedicated async rule for a network check.
