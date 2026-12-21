## Create the model and locate fields

`createForm` keeps two sets of values. Use `initialValues` for data loaded on opening and `values` for an edit already in progress. To resume an order edited offline, keep the server version as the baseline and put the local edits in current values. A reset can then recover the server version.

`form.createField` combines `basePath` and `name` into an address. The form normally reuses a field at the same address. To change its label after creation, call `field.setTitle`. Calling the factory again with a different title can give you the original model unchanged.

`form.query` selects the addresses registered at query time. `query.take` reads the first match, `query.map` produces an array and `query.forEach` visits each match. Run the query again after insertion. Use `form.getValuesIn` to read data before its control mounts.

## Update values without losing adjacent data

`form.setValues` accepts an object. With the default `merge` or `deepMerge`, updating only `address.city` preserves `address.zip`. A supplied array replaces the entire previous array. With `shallowMerge`, a new `address` object replaces the whole address. With `overwrite`, omitted root keys disappear. `form.setInitialValues` applies the same strategies to the baseline.

Use `field.setValue` for a programmatic write. In a custom control, await `field.onInput` to record the input, mark the field and its parents as modified, notify subscribers and run input validators. Wire `field.onFocus` and `field.onBlur` when tracking visits or validating on blur.

`form.createVoidField` adds a level to a control’s address without adding a JSON property. For a `city` field inside a `panel` card, look up the control at `panel.city` and read the value at `city`. With `form.createObjectField`, the group becomes part of the data path.

## Validate, submit and undo

`form.validate` checks visible, editable fields by default. A field can supply `validatePattern` and `validateDisplay` to override the form filters. A required field that was skipped may simply be read-only. The `valid` property reflects recorded errors and does not trigger a check.

`form.submit` validates before calling the handler. If validation fails, inspect `form.errors` and `field.selfErrors`. If the handler’s request fails, preserve the draft for a retry. Avoid running validation twice by calling `validate` immediately before every `submit`.

`form.reset` accepts a pattern followed by options. `preserveValues` retains input while clearing feedback and modification flags. `forceClear` uses an empty value appropriate for the field instead of its initial value. `validate` reruns checks after resetting. To undo just an address, target its fields with `address.*`.

## Subscriptions and repeated fields

`form.addEffects` ignores an identifier already registered. To replace a customer-specific subscription, call `form.removeEffects` with that identifier before registering again. For raw events, store the number returned by `form.subscribe` and pass it to `form.unsubscribe` on unmount.

`onFieldValueChange` also observes programmatic changes. `onFieldInputValueChange` lets you reserve an operation for user input, such as clearing the city when the user changes country. `onFieldReact` tracks dependencies read by the callback. Compare the computed and current values before writing to avoid a loop.

`form.createArrayField` provides list operations. Await `arrayField.move` or `arrayField.remove` before looking up a row at its new index. `arrayField.spliceValue` synchronizes values and addresses without emitting an input event. Reserve it for synchronization that should bypass input effects.
