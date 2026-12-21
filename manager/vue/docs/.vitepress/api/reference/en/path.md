## Control address or data path

`Path.parse` prepares a reusable path. For the first stop’s city, `stops.0.city` designates one value. Use `stops.*.city` to select several fields via `form.query`. Write to an object using the concrete path. A layout element can be part of a control address without appearing in the values.

`Path.match` takes a pattern and returns a predicate for candidate paths. To check whether two fields belong to the same row, use `path.parent` followed by `path.toString`. If a list changes order, recompute the numeric path from the row’s current position.

## Update an object

`Path.getIn` reads an object at a given path. `Path.existIn` distinguishes a missing key from a falsy value such as `0`. `Path.setIn` mutates the supplied object. Copy the data first if you need a baseline for comparison. `Path.deleteIn` removes the property, which can affect a presence constraint.
