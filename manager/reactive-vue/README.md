# @formivue/reactive-vue

Render Vue 3 components from Formivue observables. The adapter tracks which values a component reads and updates its view when they change.

## Installation

```sh
npm install @formivue/reactive-vue vue@^3.5.0 @formivue/reactive
```

## Usage

- **`observer(component)`** — `defineComponent` component wrapper: makes
  the component reactive to the `@formivue/reactive` observables used in
  its rendering (a single invalidation per batch).
- **`useObserver(options?)`** — reactive rendering hook (tracking around
  the composable's body, stopped on unmount).

## Example

```ts
import { defineComponent, h } from 'vue'
import { observer } from '@formivue/reactive-vue'
import { observable } from '@formivue/reactive'

export const Counter = observer(
  defineComponent({
    setup() {
      const state = observable({ count: 0 })
      return () =>
        h(
          'button',
          { type: 'button', onClick: () => state.count++ },
          state.count,
        )
    },
  }),
)
```

Used by the entire rendering layer of the Vue form designer
(`@formivue-design/vue*`) and the [`@formivue/vue`](https://github.com/stefapi/formivue-design/tree/main/manager/vue) bindings.

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/manager/reactive-vue) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
