# @formivue-design/i18n-editor

Edit one Formivue presentation property across the languages configured in
`ui.i18n`. The Vue 3 component loads its dialog on first use. A separate
draft API lets custom panels use the same validation and commit rules.

## Installation

```sh
npm install @formivue-design/i18n-editor vue@^3.5.0
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/formivue-transformer`, `@formivue-design/vue-ui`.

Include the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme)
and register the package in your Tailwind CSS 4 entry. Adjust the path to
the location of your stylesheet.

```css
@source '../node_modules/@formivue-design/i18n-editor/dist';
```

## Edit a field title

```vue
<script setup>
import { shallowRef } from 'vue'
import { QuickTranslationEditor } from '@formivue-design/i18n-editor'

const city = shallowRef({
  type: 'string',
  title: 'Ville',
  'x-i18n': { en: { title: 'City' } },
})
const options = {
  i18n: { defaultLocale: 'fr', locales: ['fr', 'en', 'es'] },
}
</script>

<template>
  <QuickTranslationEditor
    label="Titre"
    language="fr"
    :target="{ kind: 'model', node: city, property: 'title' }"
    :options="options"
    @apply="city = $event"
  />
</template>
```

Pass a stable owner object from the separate model or UI document.
The trigger counts explicit non-empty translations across active languages.
The `language` prop sets the dialog language (English, French or Spanish).
It is independent of the form language. Use `multiline` for descriptions.

| Target kind | Owner                                           | Example property                   |
| ----------- | ----------------------------------------------- | ---------------------------------- |
| `model`     | Object schema or named choice branch            | `description`                      |
| `ui`        | UI document node                                | `field.title`, `props.placeholder` |
| `option`    | An individual option, including a nested option | `label`                            |
| `column`    | An individual column definition                 | `title`                            |

Pass the compiler's registry as `options.contracts` for custom components.
Set `options.controlledBy` for text provided by a reaction or connector.
The trigger is disabled for protected properties and unconfigured languages.

## Draft lifecycle

- **Inherit** removes the local key. **Hide** writes an empty string and stops
  fallback. **Customize** requires non-empty literal text. Typing selects
  Customize. Switching modes retains your text until reset or dismissal.
- **Enter** and **Shift+Enter** navigate single-line inputs. **Tab** visits the
  mode selectors. Multiline inputs retain line breaks.
- **Reset** restores all opening values. **Escape** and **Cancel** discard the
  draft and emit `cancel`.
- **Apply** or **Ctrl/Command+Enter** emits `apply` once with a new owner. The
  parent replaces that owner in its document. Inactive translations and
  sibling properties remain intact. If the owner is replaced or the source
  or active translations change, the dialog keeps the draft open and
  blocks the write. Reopen to edit the latest version.

For custom controls, call `createTranslationDraft(target, options)` once per
editing session. Read `rows`, `source` and `disabledReason`. The computed refs
`issues`, `dirty` and `canApply` reflect changes made with `setText(locale, text)`,
`setMode(locale, mode)` and `reset()`. Call `apply(currentTarget, currentOptions)`
when valid, then create a fresh draft after replacing the owner. Drafts are
local to the session and never serialized into the documents.

## Inspect inherited text

The dialog previews every locale after each draft change, including changes
to a shared fallback. For a model target, pass the owning document as
`options.model.root` and use the actual node from that document. For a UI
field, also supply `options.model.binding`, the absolute data segments from
the compiled binding, with `null` for array items. Pass registered schemas
as `options.model.resources`. The optional `openDefinition(pointer)` callback
receives a local JSON pointer after the clean dialog closes. External
definitions stay read-only and the editor never fetches a reference.

## Multilingual choice matrix

Use `TranslationMatrix` with `kind="oneOf"` for schema branches with a
`const`, or `kind="options"` for UI options and their nested `children`.
Pass `items`, the same `options` as the quick editor, and the designer
`language`. The `apply` event carries the updated list. Replace the original
list in one operation. Values, sibling properties and inactive translations
are preserved.

For a custom view, `createChoiceMatrix(kind, items, options)` exposes
`rows` with a translation draft and computed origins per row. Call
`apply(currentItems, currentI18n)` when `canApply.value` is true. Reopen
the matrix after changes to list order, contents or language policy.

Use `kind="columns"` to translate the `title` of each column and group under
`props.columns`. Supply `options.model.root` and the component’s
`options.model.rows` from `compiled.rowBindings.get(componentId)` to preview
model translations, including column aliases. Groups never read row data.
An explicit UI title stands alone when no local annotation remains.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/i18n-editor) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/i18n-editor) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
