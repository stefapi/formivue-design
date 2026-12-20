# @formivue/core

Create forms, register fields, validate values and subscribe to lifecycle events in JavaScript or TypeScript. The engine runs independently of a UI framework.

## Installation

```sh
npm install @formivue/core
```

## Dependencies

- **Installed by npm** — `@formivue/reactive`, `@formivue/shared`, `@formivue/validator`.

## Usage

- **`createForm`** — factory for an observable form instance
  (`@formivue/reactive`): values, field errors, visible/disabled/editable
  states.
- **Field models** — `Field`, `ArrayField`, `ObjectField`, `VoidField`
  classes (`value`, `errors`, `dirty`, `valid`, `modified`…), attached via
  `form.createField({ name, basePath })`; `Graph`/`Query` for querying the
  field tree.
- **Effects** — `onFormValuesChange`, `onFieldInit`, `onFieldValueChange`…;
  the full ecosystem: [`@formivue/reactive`](https://github.com/stefapi/formivue-design/tree/main/manager/reactive) (tracking),
  [`@formivue/validator`](https://github.com/stefapi/formivue-design/tree/main/manager/validator) (validation),
  [`@formivue/json-schema`](https://github.com/stefapi/formivue-design/tree/main/manager/json-schema) (schemas),
  [`@formivue/vue`](https://github.com/stefapi/formivue-design/tree/main/manager/vue) bindings.

## Example

Register a field, update its value and observe the change. The effect receives the form, so you can read the entire values object after each change.

```ts
import { createForm, onFormValuesChange } from '@formivue/core'

const form = createForm({
  effects: () => onFormValuesChange((form) => console.log(form.values)),
})
form.createField({ name: 'username' })
form.setValues({ username: 'stef' })
```

Read the [Vue guides](https://github.com/stefapi/formivue-design/tree/main/manager/vue/docs).

## Package links

[npm](https://www.npmjs.com/package/@formivue/core) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/core) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
