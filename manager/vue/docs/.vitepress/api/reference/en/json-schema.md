## From schema to field model

`Schema` wraps nested properties as navigable nodes. Use `schema.addProperty` to add a named field and `schema.setItems` to define a list item template. `schema.mapProperties` visits children in rendering order. Its callback receives the child schema, key and index. Use the key to locate data even after reordering.

`schema.toFieldProps` prepares model configuration for the engine. `schema.toJSON` produces a representation for storage. With `false`, serialization omits nested schemas, useful when copying one node. Keep recursion enabled when saving the complete form. Save user-entered values separately.

## Drafts, valid data and conflicts

`createDataDocument` distinguishes the draft in `form.values` from publishable data. `dataDocument.exportData` attempts to publish the draft and returns a copy. With errors or conflicts, that copy can still contain the last valid version. Check `issues` and `conflicts` after export before confirming a save.

`dataDocument.replaceData` accepts a strictly newer revision. `dataDocument.applyPatch` also requires `baseRevision` to match the current revision. If a client at revision 7 receives a patch based on 6, fetch a consistent version instead of renumbering the patch. Patches target the remote baseline.

`dataDocument.resolveConflicts` affects all conflicts. With `true`, the session keeps the draft and attempts to republish it. With `false`, it restores the baseline. Show both versions before making this choice. Call `dataDocument.dispose` when abandoning the session to unsubscribe and unmount the form.

`jsonPointer` encodes segments as a JSON Pointer. A literal key `a/b` becomes `/a~1b`. `pointerSegments` reverses this operation and `valueAt` reads the decoded segments. Build patch paths with these functions to preserve keys containing a slash.
