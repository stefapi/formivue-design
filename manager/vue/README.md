# @formivue/vue

Connect a Formivue form to Vue 3.5. Use field components in templates or render a schema with your own component registry.

## Installation

```sh
npm install @formivue/vue vue@^3.5.0
```

The example imports `@formivue/core` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue/core
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue/core`, `@formivue/json-schema`, `@formivue/reactive`, `@formivue/reactive-vue`, `@formivue/shared`.

## Usage

- **`FormProvider`/`useForm`/`useField`** — injection of the observable
  `form`/`field` ([`@formivue/reactive-vue`](https://github.com/stefapi/formivue-design/tree/main/manager/reactive-vue)) into the Vue
  tree.
- **`createSchemaField({ components })`** — factory for schema-driven
  rendering: `SchemaField` + the typed factories (`SchemaStringField`,
  `SchemaObjectField`, `SchemaArrayField`…) — recursive rendering of the
  schema ([`@formivue/json-schema`](https://github.com/stefapi/formivue-design/tree/main/manager/json-schema)), `x-component`,
  `x-decorator`, `x-reactions`…; `RecursionField` is exported separately.
- **`connect`/`mapProps`/`mapReadPretty`** — high-level assembly of
  third-party components (`value`/`onChange` contract, `readPretty`
  rendering).
- **Components** — `Field`, `ArrayField`, `ObjectField`, `VoidField`,
  `ExpressionScope`, `FormConsumer`… (+ re-export of
  `@formivue/json-schema`).

## Example

The input below forwards edits through the `change` event. Render `ContactForm` in a Vue app to bind the email field to the form.

```ts
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { defineComponent, h } from 'vue'

const Input = defineComponent({
  props: { value: String },
  emits: ['change'],
  setup(props, { emit }) {
    return () =>
      h('input', {
        value: props.value,
        onInput: (event: Event) =>
          emit('change', (event.target as HTMLInputElement).value),
      })
  },
})
const { SchemaField } = createSchemaField({ components: { Input } })
const form = createForm()
const schema = {
  type: 'object' as const,
  properties: { email: { type: 'string' as const, 'x-component': 'Input' } },
}
export const ContactForm = () =>
  h(FormProvider, { form }, () => h(SchemaField, { schema }))
```

The [Vue guides](https://github.com/stefapi/formivue-design/blob/main/manager/vue/docs/guide/index.md) include instructions for rendering schema fields.
The [engine demo](https://github.com/stefapi/formivue-design/blob/main/examples/vite-usage/README.md) shows a combined export
rendered with
[`@formivue-design/formivue-runtime`](https://github.com/stefapi/formivue-design/blob/main/design/formivue-runtime/README.md).

## Package links

[npm](https://www.npmjs.com/package/@formivue/vue) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/vue) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
