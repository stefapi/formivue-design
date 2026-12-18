# @formivue/json-schema

Translate Formivue schemas into field properties, reactions and component bindings. The package also provides validation tools for JSON Schema data documents.

## Installation

```sh
npm install @formivue/json-schema
```

## Usage

- **`Schema`** — observable JSON schema model: parses the JSON into a tree
  of sub-schemas, resolves the formivue extensions (`x-component`,
  `x-component-props`, `x-reactions`, `x-data`, `x-visible`…) and the
  `JSONSchema` fragments (`$ref`, `$defs`, `definitions`).
- **Reactions** — `SchemaReaction`: declarative protocol for dependencies
  between fields (`$deps`, `target`, `fulfill.state`/`fulfill.run`) — the
  engine behind the linked/reactions of schema-driven forms.
- **`ISchema`** — complete typing of formivue schemas.
- **Data documents** — `compileDataValidator` validates Draft 2020-12 data
  and reports issues by JSON Pointer. `createDataDocument` connects a schema
  to form values and applies revisions, snapshots and JSON Patch updates.

## Example

```ts
import { Schema } from '@formivue/json-schema'

const schema = new Schema({
  type: 'object',
  properties: {
    username: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  },
})
```

Keep executable reactions and expressions in trusted schemas. For imported
UI documents, use the restricted entry points in the transformer
([`@formivue-design/formivue-transformer`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-transformer))
before rendering with [`@formivue/vue`](https://github.com/stefapi/formivue-design/tree/main/manager/vue). See the
[JSON Schema guide](https://github.com/stefapi/formivue-design/blob/main/manager/vue/docs/guide/json-schema.md) for rendering and
document imports.

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/manager/json-schema) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
