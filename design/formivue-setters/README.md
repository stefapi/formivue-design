# @formivue-design/formivue-setters

Add editors for reactions, data sources and validation to the designer’s properties panel. The editors use plain text by default and support the optional Monaco extension.

## Installation

```sh
npm install @formivue-design/formivue-setters vue@^3.5.0 @formivue-design/vue-settings-form
```

Formivue peer dependencies are `@formivue/core@^3.1.0`, `@formivue/json-schema@^3.1.0`, `@formivue/reactive@^3.1.0`, `@formivue/reactive-vue@^3.1.0`, `@formivue/shared@^3.1.0`, `@formivue/vue@^3.1.0`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/formivue-setters/dist';
```

## Quick start

Register the setters in a settings panel inside the designer workspace. Only enable executable reactions for trusted authors.

```vue
<script setup lang="ts">
import { SettingsForm } from '@formivue-design/vue-settings-form'
import {
  DataSourceSetter,
  ReactionsSetter,
  ValidatorSetter,
} from '@formivue-design/formivue-setters'

const components = { DataSourceSetter, ReactionsSetter, ValidatorSetter }
</script>

<template>
  <SettingsForm :components="components" />
</template>
```

## Integration

- **ReactionsSetter** — the "Configure" dialog of the `x-reactions` panel:
  dependencies (ArrayTable + PathSelector), state patches per property
  (`$self.<prop> = (expression)`, Monaco `javascript.expression`),
  free-form code (`fulfill.run`, Monaco `typescript`). Internal reference:
  **[`docs/reactions.md`](https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/docs/reactions.md)** (EN) — protocol,
  expression scope, examples adapted to the Vue/reka-ui stack.
- **DataSourceSetter** — data source tree (label/value).
- **ValidatorSetter** — validation rules.

The material schemas
([`@formivue-design/formivue-vue`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-vue)) reference these setters
**by name**; the `SettingsForm` resolves them via its `components` prop.

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/design/formivue-setters) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
