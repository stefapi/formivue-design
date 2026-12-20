# @formivue/reactive

Track changes to JavaScript objects, derive values and batch updates. This is the observable system behind Formivue forms and the designer.

## Installation

```sh
npm install @formivue/reactive
```

## Dependencies

This package has no runtime or peer dependencies.

## Usage

- **`observable`** — makes an object/array/map deeply observable;
  `define` — fine-grained definition
  (`observable.deep/ref/box/shallow/computed`); `markRaw`/`raw` — tracking
  opt-out.
- **`action`/`batch`** — tracked, batched mutations (a single invalidation
  per batch); `untracked` — reads outside tracking.
- **`autorun`** — reactive tracked execution; `reaction` — reacts to
  dependencies; `observe` — low-level observation of an observable.
- **`Tracker`** — manual tracking (used by the form designer: a single
  tracking instance for host **and** iframe sandbox).

## Example

Two writes inside a batch trigger one update. Dispose the observer when its owner stops listening.

```ts
import { observable, autorun, batch } from '@formivue/reactive'

const state = observable({ count: 0 })
const dispose = autorun(() => console.log(state.count)) // 0
batch(() => {
  state.count = 1
  state.count = 2
}) // a single notification: 2
dispose()
```

Vue adapter: [`@formivue/reactive-vue`](https://github.com/stefapi/formivue-design/tree/main/manager/reactive-vue).

## Package links

[npm](https://www.npmjs.com/package/@formivue/reactive) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/reactive) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
