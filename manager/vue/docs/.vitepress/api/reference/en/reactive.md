## Choose what triggers a calculation

`observable` makes reads on an object trackable. An `autorun` runs immediately and tracks the properties actually read. If a calculation reads the amount only for active invoices, the dependency on that amount disappears on an inactive run. Read the value inside the callback even if it is already available at setup time.

`reaction` separates selection from processing. The first callback returns the value to compare and the second receives the new and previous values. The first read normally establishes a baseline. Use `fireImmediately` to initialize the output too, and `equals` if the selector recreates equivalent objects.

`observe` describes mutations in a subtree, including descendants by default. Pass `false` as the third argument to narrow the subscription. Observe the object to log edits to an order. To recalculate tax only when its total changes, use a reaction on that total.

## Avoid intermediate notifications

`batch` groups synchronous writes. After a country change, update the currency and rate in the same batch to avoid calculating with stale units. If a promise supplies the rate, await the response before opening the batch. Use `untracked` to read diagnostics without adding a dependency to the active computation.

`raw` exposes the underlying object. Use `toJS` to get plain values for an adapter. Keep the disposer returned by each subscription. When tracking manually with `Tracker`, call `tracker.dispose` when the consumer goes away.
