# @formivue-design/rich-text-designer

Register `richTextDesigner` for the RichText canvas, input palette entry
and contextual property section. It reuses the static behavior, schema and
translations exported by the advanced designer. A canvas-only application
can omit Tiptap. Add [rich-text-runtime](https://github.com/stefapi/formivue-design/tree/main/design/rich-text-runtime) for editable
previews.

## Installation

```sh
npm install @formivue-design/rich-text-designer vue@^3.5.0
```

The example also registers an editable preview. Omit `@formivue-design/rich-text-runtime` when you only need the canvas.

```sh
npm install @formivue-design/formivue-transformer @formivue-design/rich-text-runtime @formivue-design/vue @formivue-design/vue-settings-form
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/shadcn-advanced-designer`, `@formivue-design/vue`, `@formivue-design/vue-settings-form`.

## Usage

Register both extensions when your application offers a design canvas and an editable form preview.

```ts
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
import { richTextDesigner } from '@formivue-design/rich-text-designer'
import { richTextRuntime } from '@formivue-design/rich-text-runtime'
import type { Component } from 'vue'
import type { DnFC } from '@formivue-design/vue'
import type { SettingsSection } from '@formivue-design/vue-settings-form'

const registry = createExtensionRegistry<Component, DnFC, SettingsSection>([
  richTextDesigner,
  richTextRuntime,
])
```

Pass the registry's components to the canvas, sections to SettingsForm and
materials to SchemaField. The existing advanced document contracts already
describe RichText as a string.

When combining the extension with other advanced controls, use
`AdvancedBaseDesignerComponents` and `AdvancedBaseMaterials`. To place the
resource in the existing input group, use `createAdvancedSources(RichTextSources.inputs)`
and omit the extension's separate palette group. See the
[playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/extensions.ts).
The legacy aggregate maps still include the static binding.

## Tiptap toolbar

In Business or Full, select **Rich text** and enable **Formatting toolbar**. Choose **Toolbar buttons** and open Preview. Hiding the toolbar preserves your selection. These options control button visibility. Keyboard shortcuts and existing formatting remain available.

```json
{
  "x-component": "RichText",
  "x-component-props": {
    "toolbar": true,
    "toolbarItems": ["bold", "italic", "h2", "bulletList", "undo", "redo"]
  }
}
```

Omit `toolbarItems` to show all 14 buttons. An empty list hides the toolbar. Supported keys — `bold`, `italic`, `underline`, `strike`, `h2`, `h3`, `bulletList`, `orderedList`, `blockquote`, `link`, `unlink`, `undo`, `redo`, `clear`.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/rich-text-designer) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/rich-text-designer) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
