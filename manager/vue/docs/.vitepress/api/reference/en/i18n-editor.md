## Edit a local translation

`createTranslationDraft` receives a target and language options. The target identifies the owner kind, node and text property. To translate only a column heading, select the column. Editing the parent field title would change a different string.

`setText` assigns text to a language. With `setMode`, `inherit` restores fallback lookup, `override` sets a local translation and `hide` suppresses text. Copying fallback text into an explicit translation prevents future fallback changes from flowing through. Inspect `issues.value` and then `canApply.value` before applying.

## Commit the edit

`QuickTranslationEditor` sends the updated owner through `apply`. Replace that owner in the document and preserve neighboring properties. `TranslationOriginView` helps explain why text is visible when the local cell is empty. On cancellation, retain the previous document.
