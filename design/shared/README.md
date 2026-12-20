# @formivue-design/shared

Use these utilities for designer events, geometry, scrolling and IDs. They have no Vue dependency.

## Installation

```sh
npm install @formivue-design/shared
```

## Dependencies

- **Installed by npm** — `requestidlecallback`.

## Usage

- **`Subscribable`** — event bus (`subscribe`/`dispatch`) on which the
  engine (`@formivue-design/core`) and its drivers are built.
- `Event` and `EventDriver` connect browser events to designer operations.
- `Point`, `Rect` and `calcDistanceOfPointToRect` help locate drop targets.
- `calcAutoScrollBasicInfo` and `scrollAnimate` handle viewport scrolling during a drag.
- `LRUMap`, `uid`, `clone` and `requestIdle` support caching, IDs, cloning and deferred work.

## Example

Subscribe to a selection event, dispatch a generated ID and release the subscription.

```ts
import { uid, Subscribable } from '@formivue-design/shared'

const bus = new Subscribable()
const unsubscribe = bus.subscribe((event) => console.log(event.id))
bus.dispatch({ type: 'selected', id: uid() })
unsubscribe()
```

Consumed by [`@formivue-design/core`](https://github.com/stefapi/formivue-design/tree/main/design/core) and the whole
[`@formivue-design/vue*`](https://github.com/stefapi/formivue-design/tree/main/design/vue) layer.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/shared) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/shared) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
