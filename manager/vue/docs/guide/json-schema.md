# JSON Schema — `@formivue/json-schema`

The same form engine, described as data: the form becomes a storable,
versionable, server-generatable JSON document. `SchemaField` (from
`createSchemaField`, see [Vue components](./vue-components.md)) renders it.

## Schema basics

```ts
const schema = {
  type: 'object',
  properties: {
    email: {
      type: 'string',
      title: 'Email',
      required: true,
      'x-decorator': 'FormItem',
      'x-component': 'Input',
      'x-component-props': { type: 'email' },
    },
  },
}
```

Standard JSON Schema keys are honored: `title`, `description`, `default`,
`type`, `enum`, `required`, `properties`, `items`, `patternProperties`,
`additionalProperties`, `maxItems`, `minLength`, … plus the `x-` extensions:

| Key                                                                                      | Purpose                                                     |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `x-component` / `x-component-props`                                                      | Control + props                                             |
| `x-decorator` / `x-decorator-props`                                                      | Wrapper + props                                             |
| `x-pattern` / `x-display`                                                                | `'editable'…` / `'none'…`                                   |
| `x-validator`                                                                            | Rules (string/object/function/array)                        |
| `x-actions`                                                                              | [Button event sequences](./actions.md)                      |
| `x-i18n`                                                                                 | [Translated labels and properties](./document-languages.md) |
| `x-declarative-reactions`                                                                | [Component reactions](./reactions.md)                       |
| `x-reactions`                                                                            | Reactive expressions (below)                                |
| `x-value` / `x-index`                                                                    | Initial value / render order                                |
| `x-content` / `x-data`                                                                   | Children / arbitrary data                                   |
| `x-visible` / `x-hidden` / `x-disabled` / `x-editable` / `x-read-only` / `x-read-pretty` | State shortcuts                                             |
| `x-compile-omitted`                                                                      | Keys excluded from expression compilation                   |

## Render a designer export

The designer exports a `{ form, schema }` object. Pass the `Materials`
registry from `@formivue-design/formivue-runtime` to `createSchemaField` so
the application interprets the same component properties as the preview.
Pass the root `form` properties to `Materials.FormLayout`.
The example below uses an export bundled with the application and trusted by
its maintainers.

```vue
<script setup lang="ts">
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import rawExport from './form.json'

const form = createForm()
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })
const layout = rawExport.form as InstanceType<typeof FormLayout>['$props']
</script>

<template>
  <FormProvider :form="form">
    <FormLayout v-bind="layout">
      <SchemaField :schema="rawExport.schema" />
    </FormLayout>
  </FormProvider>
</template>
```

Import the standard runtime's Tailwind 4 sources and supply your application's
theme tokens.

```css
@import 'tailwindcss';
@import '@formivue-design/formivue-runtime/styles.css';
```

Run `pnpm demo:playground` and open **Designer form** to try the layout and three [project templates](./demos.md).

| Component                                 | Settings carried by the schema                                                                                                                                                                                                                                                                              |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FormLayout`, `Space`, `Card`, `FormGrid` | The root `form.layout` and nested `x-component-props.layout` control label orientation. Component `style` carries CSS such as display, width, margin, padding and flex gap. Grid spacing uses `rowGap` and `columnGap`.                                                                                     |
| `FormTab`                                 | Set `x-component-props.activeKey` to the default tab. The first available tab opens when the key is absent or unavailable.                                                                                                                                                                                  |
| `FormCollapse`                            | Set `x-component-props.defaultOpenKeys` to an array of panel keys. An empty array opens none. Set `accordion: true` for one open panel at a time.                                                                                                                                                           |
| `Cascader`, `TreeSelect`                  | Options in `enum` can have nested `children` at any level.                                                                                                                                                                                                                                                  |
| `Slider`                                  | Use the field's numeric `default` and the component's `min`, `max` and `step`. Set `showValue: false` to hide the numeric readout.                                                                                                                                                                          |
| `Text`                                    | Set `content` and choose `format: 'text'` for plain text with line breaks, or `format: 'html'` for filtered formatting markup. Plain text is the default.                                                                                                                                                   |
| `ArrayCards`, `ArrayTable`                | The field's `default` is an array of records and `items` describes each item. The `Addition` control accepts `title`, `defaultValue` and `method: 'push' \| 'unshift'`. Keep the configured row controls and column properties in the export. The table's sort handle supports dragging and the arrow keys. |

Tab and accordion keys are the names in the container's `properties`,
or the explicit `x-component-props.key` on the tab or panel.
The designer exports visual reactions in `x-declarative-reactions` and keeps trusted code in `x-reactions`.

## Import documents

See [Multilingual forms](./document-languages.md) for a complete three-file example with language switching.

Use `@formivue-design/formivue-transformer` to import documents from users or
external sources. For the separate `ui.json`, `data.schema.json` and
`data.json` files, call `parseFormDocuments` and `createFormDocument`.
Render the resulting session's `form`, `formProps`, `schema` and `scope` with
`FormProvider`, `FormLayout` and `SchemaField`. Call `dispose()` when the
session closes.

Restricted rendering is the default at the import and compilation entry
points. It accepts declarative bindings, rejects executable rendering metadata
and filters component attributes. `transformToTreeNode({ form, schema })`
applies this policy to combined exports brought into the canvas. Keep the
source trust decision in the application. Pass `{ trusted: true }` only for
content explicitly approved to run JavaScript in the renderer.

The direct `SchemaField` API renders a schema supplied by the application.
Route imported files through the restricted entry points before rendering them.

### Preserve actions and languages

In `ui.json`, the shared library lives at `ui.form["x-action-library"]` and each button carries `field["x-actions"]`. The host supplies handlers. Use `FormActionProvider` in restricted mode for imported forms and authorize reviewed steps explicitly, including shared ones. Trusting JavaScript does not grant action permissions. See [button integration](./actions.md).

Keep `ui.i18n` and the original `x-i18n` annotations when saving. The combined canvas stores language settings in `form.i18n`. Export the [source documents](./document-languages.md) to retain every locale.

## Expressions

For trusted schemas, double-curly expressions
(`&#123;&#123; ... &#125;&#125;`) are compiled against the scope supplied by
`createSchemaField` or `ExpressionScope`.

::: v-pre

```json
"fulfill": {
  "state": {
    "value": "{{ $deps[0] > 0 ? Math.round(($deps[1] / $deps[0]) * 1000) / 10 : 0 }}"
  }
}
```

:::

The expression engine can be replaced wholesale with
`Schema.registerCompiler(fn)`; `Schema.compile(expression, scope)` /
`Schema.shallowCompile` are the lower-level entry points.

## `x-reactions`

Dependencies between fields, expressed as data. Accepts an object, an array,
or a function. Each reaction supports:

- **`dependencies`** — field paths; values become `$deps` in expressions.
- **`target`** — the field to act on (defaults to the owner field).
- **`when`** — double-curly expression (or boolean) guarding the reaction.
- **`effects`** — `SchemaEffectTypes[]` (trigger filtering).
- **`fulfill`** — `{ state?, schema?, message?, runner? }`: state patches,
  full schema replacement, a message to set, or a runner function.

::: v-pre

```ts
const schema = {
  properties: {
    rate: {
      type: 'number',
      'x-pattern': 'readPretty',
      'x-reactions': {
        dependencies: ['income', 'rent'],
        fulfill: {
          state: {
            value:
              '{{ $deps[0] > 0 ? Math.round(($deps[1] / $deps[0]) * 100) : 0 }}',
          },
        },
      },
    },
    guarantorNeeded: {
      type: 'boolean',
      'x-reactions': {
        dependencies: ['rate'],
        fulfill: { state: { visible: '{{ $deps[0] > 33 }}' } },
      },
    },
  },
}
```

:::

## Edit and save a schema

The key passed to `addProperty` becomes the field name. The method returns the child node. Keep the root to save the complete form.

```ts
import { Schema } from '@formivue/json-schema'

const address = new Schema({ type: 'object' })
const city = address.addProperty('city', {
  type: 'string',
  title: 'Destination',
  'x-component': 'Input',
})
console.log(city.name) // city
console.log(address.mapProperties((field, key) => [key, field.title]))
// [['city', 'Destination']]
const saved = JSON.stringify(address.toJSON())
address.removeProperty('city')
const restored = new Schema(JSON.parse(saved))
console.log(restored.properties?.city.title) // Destination
```

`mapProperties` visits one level and passes the node, key and index to the callback. To list fields inside a nested address, call it on the address node. `removeProperty` changes the parent and returns the removed node. The string saved before removal still contains the city.

`toJSON()` describes the structure. Save answers separately using the form values. When loading, supply a registry containing `Input` to `createSchemaField`. JSON stores the component name while the application supplies its implementation. To synchronize answers across editors, see [documents and conflicts](./api/json-schema.md).
