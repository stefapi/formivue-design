# @formivue/reactive — the reactive core

`@formivue/core`'s state graph (Form → Fields, drafts, pattern lifecycles) is
built on `@formivue/reactive`, a framework-agnostic reactivity system —
which is why core runs headless, in Node, workers or any renderer.

## Track a derived value

```ts
import { observable, autorun, reaction, batch } from '@formivue/reactive'

const line = observable({ price: 10, quantity: 2 })
const stopDisplay = autorun(() => console.log(line.price * line.quantity))
const stopHistory = reaction(
  () => line.price * line.quantity,
  (total, previous) => console.log({ previous, total }),
)

batch(() => {
  line.price = 12
  line.quantity = 3
})
stopDisplay()
stopHistory()
```

`autorun` reads price and quantity on installation, so it displays 20. The batch then produces 36 in a single update. `reaction` establishes a baseline on its first pass and sends `{ previous: 20, total: 36 }` on the second. If changes cancel out and preserve the total, the reaction skips that equal result.

To receive the mutations themselves, call `observe` on the object. Put diagnostic reads inside `untracked` to exclude them from dependency tracking. Group synchronous writes in `batch` after receiving remote data. [Compare subscriptions](./api/reactive.md) and [choose between Vue and Formivue](./reactive-vs-vue.md).

## Connecting Vue with `@formivue/reactive-vue`

Two exports: `observer(component)` and `useObserver(options?)`.

```ts
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { observer } from '@formivue/reactive-vue'

const form = createForm({ initialValues: { city: 'Paris' } })

// wraps a component's setup/render: reads of formivue models
// inside render collect @formivue/reactive deps and re-run the render on change
const FormStatePanel = observer(
  defineComponent({
    setup: () => () => h('pre', JSON.stringify(form.values)),
  }),
)
```

`useObserver()` may also be called directly inside a `setup()` — it binds a
`Tracker` to the instance's `$forceUpdate` (with an optional
`scheduler: (updater) => void`), and disposes on `onBeforeUnmount`.
