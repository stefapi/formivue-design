# @formivue-design/template-library

Let users browse sample projects and open a project in a new tab. Your application supplies the catalog, destination URLs and storage.

## Installation

```sh
npm install @formivue-design/template-library vue@^3.5.0
```

The example imports `@formivue-design/templates` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/templates
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/templates`, `@formivue-design/vue-ui`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/template-library/dist';
```

## Quick start

The host must handle the destination route and resolve the selected ID. The example uses the three built-in projects.

```vue
<script setup lang="ts">
import { TemplateLibrary } from '@formivue-design/template-library'
import {
  projectTemplates,
  type ProjectTemplate,
} from '@formivue-design/templates'

const templates = projectTemplates()
const href = (item: ProjectTemplate) =>
  '/designer?demo=' + encodeURIComponent(item.id)
</script>

<template>
  <TemplateLibrary :templates="templates" :href="href" />
</template>
```

## Integration

See the
[playground integration](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/widgets/ActionsWidget.ts).

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/template-library) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/template-library) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
