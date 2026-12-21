# JSON files and fields

Choose the format by what you want to keep. Save `formivue.project.json` to resume editing, export `formivue-schema.json` for the canvas alone, or use the following three files to change data independently of presentation.

## A working form in three files

### ui.json

```json
{
  "version": 1,
  "form": { "layout": "vertical" },
  "nodes": [
    {
      "id": "contact-1",
      "key": "city",
      "kind": "field",
      "bind": "/city",
      "component": "Input",
      "field": { "x-decorator": "FormItem" },
      "props": { "placeholder": "Paris" }
    }
  ]
}
```

### data.schema.json

```json
{
  "type": "object",
  "properties": {
    "city": { "type": "string", "title": "Destination", "minLength": 2 }
  },
  "required": ["city"],
  "additionalProperties": false
}
```

### data.json

```json
{ "city": "Lyon" }
```

The input displays Lyon. Change `data.json` to prefill another city. Change `props.placeholder` to alter the hint shown when empty. Removing `city` violates `required`, while `"L"` violates `minLength`. Extra keys fail because `additionalProperties` is false.

### Vue + Vite

Use Vite’s raw imports because `parseFormDocuments` expects three strings. The session owns the live form. To save edits, read `session.exportDocuments().data` before unmounting. Include the [runtime styles](./json-schema.md#render-a-designer-export).

```vue
<script setup lang="ts">
import { onUnmounted } from 'vue'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import {
  createFormDocument,
  parseFormDocuments,
} from '@formivue-design/formivue-transformer'
import ui from './ui.json?raw'
import dataSchema from './data.schema.json?raw'
import data from './data.json?raw'

const session = createFormDocument(parseFormDocuments({ ui, dataSchema, data }))
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })
onUnmounted(() => session.dispose())
</script>

<template>
  <FormProvider :form="session.form">
    <FormLayout v-bind="session.formProps">
      <SchemaField :schema="session.schema" :scope="session.scope" />
    </FormLayout>
  </FormProvider>
</template>
```

## UI node reference

`version` must be the number `1`. The required `nodes` array sets display order. Optional `form` configures the layout. Optional `i18n` lists `locales`, `defaultLocale` and an optional `fallbackLocale`. See [translations](./document-languages.md).

| Field                        | Usage                                                                                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `key`, `kind`          | Required. Stable node identifier, local key and role (`field`, `object`, `array` or `void`).                                                                                              |
| `component`, `props`         | Registry name and static component settings.                                                                                                                                              |
| `field`, `options`, `x-i18n` | Field metadata (title, decorator, reactions), choice objects and localized texts.                                                                                                         |
| `bind`                       | Write target as a JSON Pointer relative to the current object. Required except on a `void` container or the `item` node itself, where it must be omitted.                                 |
| `children`, `item`, `rowKey` | Nested nodes, repeated node template and stable string or numeric property of each row.                                                                                                   |
| `bindings`                   | Map a component property to a source `path` from the root, or set `scope: "parent"`. `columnPaths` maps columns to row pointers. `types` lists expected JSON types for custom properties. |

For `{"stops":[{"id":7,"city":"Lyon"}]}`, declare `stops` as an array with object `items` in the data schema. Bind the array node to `/stops`, set `rowKey` to `id`, then use an object `item` with a child bound to `/city`. The first child writes to `/stops/0/city`. Keep IDs unique when inserting or moving rows.

## Canvas and project

- **formivue-schema.json** — `transformToSchema(tree)` returns layout `form` and renderable `schema`. The same input lives in `schema.properties.city` with `x-component: "Input"` and `x-component-props`. Preserve `x-designable-id` for identity and `x-index` for order. Use `transformToTreeNode` to reopen it or `splitFormSchema` to separate the documents. See [schema keys](./json-schema.md).
- **formivue.project.json** — `format: "formivue.designer-project"`, `version: 1`, `canvas` (tree with `componentName`, `id`, `props`, `children`) and `state`. Use `parseDocumentProject` and `stringifyDocumentProject` from `@formivue-design/data-model`.

| `state`                                          | Meaning                                                                                                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `version`, `selected`, `drafts`                  | Version 1, selected model and drafts keyed by model. Each draft holds file strings in `files`, path changes in `renames` and optional `uiOverrides`.                                 |
| `project`                                        | Optional `base` document set with `variants` and optional last generated `canvasDataSchema`. Each variant stores `name`, `dataSchema`, `data`, `renames` and optional `uiOverrides`. |
| `applied`, `pendingReconciliation`, `extensions` | Optional applied documents, pending changes (`proposed`, `choices`, optional `stale`) and extension state.                                                                           |

## Automation files

### rules.json

```json
{
  "version": "1.0",
  "rules": [
    {
      "id": "destination",
      "name": "Destination",
      "when": { "always": true },
      "then": [{ "action": "setRequired", "target": "city", "value": true }]
    }
  ]
}
```

`when` also accepts a comparison (`field`, `operator`, `value`) or groups with `all` and `any`. `then` runs on a match, optional `else` otherwise. Set `enabled: false` to disable a rule, `priority` to order it or `mode: "manual"` for explicit execution. Rule paths use canvas names like `city`, not UI pointers like `/city`.

- **ruleBindings.json** — `[["contact-1","city"]]` links a canvas ID to a rule path. Edit the second entry to redirect references.
- **ruleScenarios.json** — Array of tests with unique `name`, initial `input` and assertions in `expected`. Apply in the [designer](./designer.md) to rerun them.

### connectors.json

```json
{
  "version": "1.0",
  "connectors": [
    {
      "id": "lookup",
      "name": "Destination",
      "method": "GET",
      "url": "/api/destination",
      "parameters": [],
      "output": { "kind": "value", "path": "result.city", "field": "city" }
    }
  ]
}
```

For a response `{"result":{"city":"Tours"}}`, the target is `city` and the mapped value is Tours. Parameters pair `name` with a constant `value` or source `field`. For `output.kind: "options"`, supply `label` and `value` keys for each result. See [headers, secrets and POST bodies](./business.md).

### workflow.json

```json
{
  "version": "1.0",
  "name": "Destination",
  "steps": [{ "id": "review", "name": "Review", "role": "manager" }]
}
```

Version `"1.0"` processes approval steps in order, optionally filtered by `when`. Version `"2.0"` adds `transitions` with `from` (null at submission), event `on`, destination `to`, optional condition `when` and traversal `limit`. Automatic steps use `kind` (`rule` or `connector`) and `ref` instead of a role.

To submit from a button, configure [`x-actions`](./actions.md) with numeric `version: 1` and an `events.click` array containing `{"id":"send","type":"workflow.submit"}`. The host must provide the workflow and actor. Follow the [import restrictions](./json-schema.md#import-documents) before loading external files.
