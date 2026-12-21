## Choose a property editor

`DataSourceSetter` receives choices through `value` and passes the new list to `onChange`. Keep each option’s value stable and edit its display label. Renaming a value can make existing responses unresolvable. Preserve option metadata for translated lists.

`ValidatorSetter` edits the validator definition. To verify the result, export the field, trigger an error with an invalid value and then enter a valid value. Clearing the message confirms that the validator trigger and result are wired to the control.

## Edit an existing reaction

`ReactionsSetter` receives the existing definition. Use `inspectReactionCompatibility` before converting to the visual editor. Preserve the source when a construct cannot be represented there. With `createReactionSession`, distinguish an incomplete draft from the last valid sequence and test the opposite branch before applying.
