# @formivue/core — the headless form engine

`@formivue/core` manages values, fields, validation and lifecycle events independently of the rendering framework.

```ts
import { createForm } from '@formivue/core'

const form = createForm({ values: { email: '' } })
```

## `createForm(options?: IFormProps<T>)`

| Option                                              | Type                   | Description                                              |
| --------------------------------------------------- | ---------------------- | -------------------------------------------------------- |
| `values`                                            | `object`               | Current form values                                      |
| `initialValues`                                     | `object`               | Initial values (reset baseline)                          |
| `pattern`                                           | `FormPatternTypes`     | `'editable' \| 'readOnly' \| 'disabled' \| 'readPretty'` |
| `display`                                           | `FormDisplayTypes`     | `'none' \| 'hidden' \| 'visible'`                        |
| `editable` / `readOnly` / `disabled` / `readPretty` | `boolean`              | Pattern shortcuts                                        |
| `hidden` / `visible`                                | `boolean`              | Display shortcuts                                        |
| `effects`                                           | `(form: Form) => void` | Register lifecycle hooks (see [effects](./effects.md))   |
| `validateFirst`                                     | `boolean`              | Stop at the first validation message                     |
| `validatePattern`                                   | `FormPatternTypes[]`   | Which patterns trigger validation                        |
| `validateDisplay`                                   | `FormDisplayTypes[]`   | Which displays trigger validation                        |
| `designable`                                        | `boolean`              | Enable graph editability                                 |

## Form API

**State (observable):** `valid`, `invalid`, `errors`, `warnings`,
`successes`, `modified`, `initialized`, `submitting`, `loading`,
`validating`, `values`, `initialValues`, `pattern`, `display`, `props`,
`state`.

**Fields:** `createField`, `createArrayField`, `createObjectField`,
`createVoidField` — each takes `{ name, basePath?, ...fieldProps }` and
returns the field model.

### Load a record and apply a partial update

A record contains an address and two order lines. When changing the city, choose the write scope according to what the server actually returned.

```ts
import { createForm } from '@formivue/core'

const order = createForm({
  initialValues: {
    address: { city: 'Paris', zip: '75001' },
    lines: [{ price: 10 }, { price: 20 }],
  },
})

order.setValues({ address: { city: 'Lyon' } })
console.log(order.getValuesIn('address.zip')) // 75001
order.setValuesIn('address.zip', '69001')
order.setValues({ lines: [{ price: 30 }] })
console.log(order.values.lines.length) // 1
```

`setValues` merges nested objects by default. An incoming array replaces all rows. To update a single price without losing the second row, call `setValuesIn('lines.0.price', 30)`. Use `shallowMerge` to replace supplied branches and `overwrite` for a complete record. `setInitialValues` changes the baseline used for subsequent resets.

### Query a model and listen for changes

Data can exist before a field is created. `getValuesIn` reads data while `query` examines registered fields. For a layout group, `address` includes the group and `path` follows the data structure.

```ts
const city = order.createField({ name: 'city', basePath: 'address' })
const matches = order.query('address.*')
console.log(matches.take()?.address.toString())
console.log(matches.map((field) => field.path.toString()))

const subscription = order.subscribe(({ type }) => console.log(type))
try {
  await city.onInput('Tours')
} finally {
  order.unsubscribe(subscription)
}
```

`take()` returns a field or `undefined`. Call `map` on the query to obtain an array, then use array methods. Create a fresh query after structural changes. The numeric subscription ID removes just that listener.

### Validate a section or submit the form

Use `await order.validate('address.*')` to check a step. For the final button, `submit` already includes validation. The callback runs only after it succeeds. Field errors and a failing service call need separate presentation.

```ts
async function save(send: (values: typeof order.values) => Promise<void>) {
  try {
    await order.submit(send)
  } catch (reason) {
    if (!order.errors.length) throw reason
    return order.errors.map(({ address, messages }) => ({ address, messages }))
  }
}
```

Use `reset('address.*')` to undo address edits. With `preserveValues: true`, the engine clears input state and feedback while keeping data. `forceClear: true` requests a field-appropriate empty value. Add `validate: true` to recompute messages immediately. To clear only errors while preserving edit status, call `clearErrors` with the desired pattern.

[Browse form methods and write strategies](./api/core.md#class-form)

## Field API

**State (observable):** `value`, `initialValue`, `required`, `title`,
`description`, `display`, `pattern`, `disabled`, `readOnly`, `readPretty`,
`editable`, `hidden`, `visible`, `modified`, `loading`, `validating`,
`valid`, `invalid`, `errors` (raw feedback objects), `selfErrors`
(string messages — same for `Warnings`/`Successes`), `validator`,
`dataSource`, `component`, `componentProps`, `decorator`,
`decoratorProps`, `address`, `path`, `index`, `indexes`, `parent`,
`form`, `feedbacks`.

### Bind a control and handle a list

`setValue` writes a calculated value. Use `onInput` for user input so the associated effects and validation run. `setRequired` changes the required state. `setValidatorRule` updates a named rule and `setValidator` replaces the validator definition. To disable input without hiding the field, use `setPattern('disabled')`.

```ts
const rows = order.createArrayField({ name: 'lines' })
await rows.push({ price: 45 })
await rows.move(1, 0)
console.log(order.getValuesIn('lines.0.price')) // 45
await rows.remove(1)
```

`push` appends, `unshift` prepends and `insert` adds at the chosen index. `pop` and `shift` remove the end and start respectively. Use model operations so fields follow their rows. After moving a row, read it at its new index before changing a price.

`move(from, to)` takes zero-based indices within the list. `moveUp` and
`moveDown` wrap at the ends.

**ObjectField** additionally: `addProperty(key, value)`,
`removeProperty(key)`.

**VoidField** models layout-only nodes (no value): section titles,
group boxes, computed display tiles.

**Reactions:** any field accepts a `reactions: ((field) => void)[]`
option — functions re-executed automatically whenever a value they read
changes. This is the idiomatic replacement for Vue `watch`/`computed`
inside form models (see `examples/vite-usage`).

## Update a query result

`form.query('rows').take()` can return `undefined` before the field is created. Check the result with `isArrayField` before calling `move`. An array in `form.values` does not guarantee that the model exists. To read just the data, use `form.getValuesIn('rows')`.

See the [model methods](./api/core.md).

## Keep form state and project files separate

A form instance holds live values and field state. A [designer project](./designer.md) also contains the editable tree, drafts and business definitions. Exporting current values alone cannot recreate that project. When embedding a preview, [choose when to reuse or replace the session](./preview.md) and release it on unmount.
