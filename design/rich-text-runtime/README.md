# @formivue-design/rich-text-runtime

Optional Tiptap editing for the existing RichText string field. No designer
package is required. Add the editable binding after the static material.

## Installation

```sh
npm install @formivue-design/rich-text-runtime vue@^3.5.0
```

The example imports `@formivue-design/shadcn-advanced-runtime` and `@formivue/vue` directly. To run it, declare these packages in your application as well.

```sh
npm install @formivue-design/shadcn-advanced-runtime @formivue/vue
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/shadcn-advanced-runtime`, `@lucide/vue`, `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`.

## Usage

Merge the editable material last so a `RichText` field uses the Tiptap editor.

```ts
import { createSchemaField } from '@formivue/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime'
import { RichTextMaterials } from '@formivue-design/rich-text-runtime'

const { SchemaField } = createSchemaField({
  components: { ...AdvancedMaterials, ...RichTextMaterials },
})
```

With a host extension registry, use `richTextRuntime` alongside
`AdvancedBaseMaterials` to avoid registering the static and editable bindings
under the same key. Include both runtime dist directories in Tailwind sources
and deploy the asynchronous RichTextEditor chunk.

The editor loads when an editable control mounts. Read-only, disabled,
read-pretty and canvas views use the same DOMPurify filter as the static
material. Paste and change events apply the filter too. A missing editor
leaves the stored value intact. See the [schema and allowed HTML](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#richtext).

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

[npm](https://www.npmjs.com/package/@formivue-design/rich-text-runtime) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/rich-text-runtime) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
