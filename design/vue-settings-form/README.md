# @formivue-design/vue-settings-form

Render the property editors for the selected designer node. The panel reads its property schema, writes changes to the node and groups settings by context.

## Installation

```sh
npm install @formivue-design/vue-settings-form vue@^3.5.0 @formivue/core @formivue/reactive @formivue/reactive-vue @formivue/shared @formivue/vue
```

## Dependencies

- **Required peers** — `vue@^3.5.0`, `@formivue/core@^3.1.0`, `@formivue/reactive@^3.1.0`, `@formivue/reactive-vue@^3.1.0`, `@formivue/shared@^3.1.0`, `@formivue/vue@^3.1.0`.
- **Formivue dependencies** (installed by npm) — `@formivue-design/core`, `@formivue-design/formivue-transformer`, `@formivue-design/formivue-vue`, `@formivue-design/i18n-editor`, `@formivue-design/shared`, `@formivue-design/vue`, `@formivue-design/vue-ui`, `@formivue/actions`.
- **Third-party dependencies** (installed by npm) — `classnames`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/vue-settings-form/dist';
@source '../node_modules/@formivue-design/i18n-editor/dist';
```

## Quick start

Mount the panel inside an active designer workspace. It follows the current selection.

```vue
<script setup lang="ts">
import { SettingsForm } from '@formivue-design/vue-settings-form'
</script>

<template>
  <SettingsForm />
</template>
```

## Form languages

Select the root Form and open **General → Languages**. Add language tags
such as `fr` or `en-GB`, move them up or down and choose a default and an
optional fallback. Reordering leaves the default unchanged. Deactivating
the default selects the first remaining language. Removing an explicit
fallback restores fallback to the default. At least one language stays active.

**Apply** writes the validated configuration to the root node’s `i18n`
property. The transformer exports it as `ui.i18n`. Deactivating a language
keeps its `x-i18n` translations. **Cancel** discards the entire draft.

## Translate a component property

With at least two active form languages, select a field and use the translation
icon beside a text setting or expand **Translations**. Both open the same
[lazy editor](https://github.com/stefapi/formivue-design/blob/main/design/i18n-editor/README.md). The summary counts non-empty local
translations in active languages. Disabled entries explain what controls
the text, such as a binding or a declarative reaction.

The panel writes view overrides under `field` or `props` in the canvas
annotation. It preserves model translations. Pass the same component
contract registry used to compile your documents via
`<SettingsForm :contracts="contracts" />` so extension binding slots stay
protected. If your package manager isolates nested dependencies, point
Tailwind's second source above at the installed editor's `dist` directory.

## Integration

- **`SettingsForm`** — the properties panel: current selection →
  `createForm({ values: node.props })` (observable write-through) →
  rendering of the behavior's `propsSchema` via `SchemaField`. Effects:
  `useLocales` (titles/tooltips/dataSource from `node.getMessage` +
  `GlobalRegistry`) and `useSnapshot` (1 s debounce →
  `operation.snapshot('update:node:props')`).
- **`SchemaField`** combines the settings editors and the component registry
  supplied by the application. See the
  [designer playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/README.md) for
  the standard wiring.
- **Editors** include `SizeInput`, `ValueInput`, `ColorInput`, `ImageInput`, `PositionInput`, `CornerInput`, `MonacoInput` and `DrawerSetter`. Use `BoxStyleSetter`, `BorderStyleSetter` or `FontStyleSetter` for grouped CSS properties.
- **Code editing** — `MonacoInput` remains the settings entry point. It uses
  a native textarea by default. In JSON mode, invalid drafts remain local
  until corrected. JavaScript and TypeScript are plain text in this mode.
  Install the optional [code editor](https://github.com/stefapi/formivue-design/tree/main/design/code-editor) for syntax diagnostics,
  formatting, help and autocomplete. The editor is selected per Vue app.

## Contextual sections

SettingsForm organizes standard field schemas into General, Actions, Data, Appearance,
Validation and Conditions. Sections with no settings are omitted. Collapsing
a section leaves its editors mounted. Legacy settings schemas outside the
field and form templates retain their layout unless a section applies.

Categories affect only the property panel. To override the default category
for a component editor, set `x-settings-category` on its **settings schema**
to `general`, `actions`, `data`, `appearance`, `validation` or `conditions`.
The original material schema and property paths stay unchanged.

### Module integration

Pass an array of `SettingsSection` objects to the `sections` prop. Use
`match` to target the selected node. The panel reevaluates that predicate
when the observed properties change. Use editor reactions for visibility
conditions within a section.

```ts
import { h } from 'vue'
import {
  SettingsForm,
  type SettingsSection,
} from '@formivue-design/vue-settings-form'

const sections: SettingsSection[] = [
  {
    id: 'catalog',
    title: { 'en-US': 'Catalog', 'fr-FR': 'Catalogue', 'es-ES': 'Catálogo' },
    match: (node) => node.props?.['x-component'] === 'CatalogPicker',
    paths: ['x-component-props.source', 'x-component-props.filters'],
    properties: {
      'x-component-props.limit': {
        type: 'number',
        title: 'Limit',
        'x-decorator': 'FormItem',
        'x-component': 'NumberPicker',
        'x-component-props': { min: 1 },
      },
    },
    defaultExpand: false,
  },
]

const renderSettings = () => h(SettingsForm, { sections })
```

Choose an ID starting with a letter, followed by letters, digits, hyphens
or underscores. The six category IDs are reserved. Each matching section
must have a unique ID. Sections appear in registration order after the
built-in categories. The first matching section to claim a path moves its
existing editor. Missing paths are skipped. Use `properties` only for new
paths supported by the material. Register custom editors with `components`.

## Button actions

Select Button, Submit or Reset in any settings profile to open the **Actions** section. Choose a trigger, a command and, for field commands, a target. The sentence below the controls previews the change. **Apply** writes one validated `x-actions` document. **Cancel** discards the draft.

Click supports form validation, submission, reset and clearing errors. Field commands can validate, reset, focus, assign a scalar value, change visibility, enable editing or require a value. Blur supports validation only. The target list uses data paths and skips repeated row templates. A missing target prevents applying the change. Multi-step sequences, dynamic expressions and unsupported commands remain read-only.

Register `ActionBuilder` from [the optional action builder](https://github.com/stefapi/formivue-design/blob/main/design/action-builder/README.md) in `components` for nested click sequences. Include its stylesheet. The advanced editor uses the same `simpleActions` helpers for field paths, command parameters and typed constants.

## Settings profiles

Pass a reactive `SettingsProfile` to the panel, for example
`h(SettingsForm, { profile: profile.value, sections })`.

- `business` shows common content, choices, defaults and required controls.
- `advanced` adds layout, validation and component settings. Technical
  editors such as field names, reactions, raw styles and HTTP headers stay hidden.
- `developer` (default) includes every editor available in the current context.

Set `'x-settings-profile': 'advanced'` on a settings editor to override its
minimum profile. The same three values apply to built-in and module editors.
A composite editor is filtered as a unit. Unclassified editors appear from
the advanced profile onwards.

The profile changes only the panel. Hidden values remain in the document
and can still affect runtime behavior. Enforce permissions separately in
the host and on the server.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/vue-settings-form) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/vue-settings-form) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
