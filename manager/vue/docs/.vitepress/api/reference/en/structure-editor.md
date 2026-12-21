## Apply a command while preserving the last valid document

`createStructureSession` delegates allowed operations, tree reading and validation to the adapter. The panel reads `root` to display the tree and `draft` to continue editing. Accessors return copies. Mutating a copy directly does not update the session.

`structureSession.dispatch` targets an identifier. With `valid`, the document can be saved. With `draft`, show issues and keep the last valid `document`. With `rejected`, the operation is not applied. Use `hasCapability` to disable a forbidden command on the selected node in advance.

## Synchronize another view

`structureSession.refresh` rechecks the current draft when available fields change. `structureSession.replace` installs a new document supplied by another editor. `structureSession.discard` restores the last valid draft. When switching from text, parse with `parseStructureJson` and validate the domain format before replacing the tree.
