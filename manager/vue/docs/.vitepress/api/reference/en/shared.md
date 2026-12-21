## Choose the depth of a copy

`shallowClone` creates a new container for an array or plain object. Nested objects remain shared. If you copy an order this way and change `draft.lines[0].price`, you may also change the original price. Use `clone` to isolate nested arrays and plain objects in a cancellable draft.

`isPlainObj` identifies plain data objects before traversal. `isUndef` separates an absent value from a zero quantity. Check `isArr` before a list operation if input can be an object or array. Preserve business identifiers when copying data for comparison.

## Iterate and move entries

`map` preserves object keys and produces an array for array input. Use `each` for a side effect on each entry. To sum with `reduce`, supply an initial accumulator so an empty list has a defined result too.

`move` mutates and returns the input array. Equal or out-of-range indices leave it unchanged. For a list with mounted fields, use the engine’s `ArrayField.move` so the associated addresses and state move too.
