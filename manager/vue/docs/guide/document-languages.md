# Multilingual forms

A travel request stores `"train"` in every language. The traveller sees **Train** in French and **Rail** in English. Switching languages keeps the current destination, validation state and unsaved edits. The host chooses the language independently for each form. The designer interface and the language of validation messages have their own settings.

## Choose a language in the playground

Open `ui.json` in **Project JSON files**. Add `i18n` at the root as shown below, click **Apply to preview** and open **Preview**. The **Form language** picker also appears in **Data model → Test data**, where it uses the selected variant’s draft.

Languages appear in `i18n.locales` order. Two to four languages use individual buttons. Five or more use a dropdown. The picker stays hidden for a single language or no configuration. Extra translations in the data schema do not add languages to the picker.

The preview starts in the default language. Switching keeps edits in place and leaves `defaultLocale` and the designer language unchanged. Importing another archive resets the choice.

## Try the travel form

Copy the four files from `examples/multilingual` into the same directory in a Vue 3.5 application using Vite. The example uses the standard Input and Select components available in Light, Standard, Business and Full.

```sh
npm install @formivue/core @formivue/vue @formivue/json-schema @formivue-design/formivue-runtime @formivue-design/formivue-transformer @formivue-design/data-model
```

Mount `<TravelForm :locale="language" />` and change the parent's `language` ref. Edit Lyon before switching languages. The new value should stay in the input.

| Host language   | Field title | Description              | Selected option |
| --------------- | ----------- | ------------------------ | --------------- |
| Omitted or `fr` | Ville       | Ville de destination     | Train           |
| `en-GB`         | Destination | Destination town or city | Rail            |
| `en-US`         | Destination | Destination city         | Rail            |
| `de`            | Ville       | Ville de destination     | Train           |

### data.json

Store the values that the application submits. Paths, codes and types stay the same across languages.

<<< @/../../../examples/multilingual/data.json

### data.schema.json

Define reusable titles and descriptions on the model. The same lookup works through local references, registered resources, nested objects and array items. Use `oneOf` with a typed `const` and a translated `title` for named choices. A plain `enum` holds raw values.

<<< @/../../../examples/multilingual/data.schema.json

### ui.json

The UI overrides the English title and inherits the description. `locales` lists active languages and must include the default and any explicit fallback.

<<< @/../../../examples/multilingual/ui.json

### TravelForm.vue

Vite's `?raw` imports provide the three strings expected by `parseFormDocuments`. The Vue ref updates the existing session. The renderer receives its latest schema even when new fields mount.

<<< @/../../../examples/multilingual/TravelForm.vue

## Resolve a missing translation

For each property, try the requested language or the document default, then its parents. Next try the configured fallback or the default and its parents. Skip inactive languages. For the same language, the UI wins over the model. An exact model translation therefore wins over a less specific UI translation. Finally use the source text. An explicit empty string stays empty.

In the example, `en-GB` supplies the exact description and inherits the English UI title. `en-US` falls back to `en`. German uses the French source text.

| Location of `x-i18n`                  | Keys inside each language                                                                             |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Data schema                           | `title`, `description`                                                                                |
| UI node                               | `field.title`, `field.description` as nested objects                                                  |
| Component properties on the UI node   | `title`, `description`, `placeholder`, `label`, `aria-label`, `tooltip`, `help`, `text` under `props` |
| Entry in `options` or `props.options` | `label`, including nested `children`                                                                  |
| Column in `props.columns`             | `title`, including nested `children`                                                                  |

For example, put `"x-i18n": { "en": { "label": "Rail" } }` directly on a choice. Keep its `value` unchanged. An explicit label without annotations stays fixed. Bound properties retain their bindings. Only literal strings are allowed. Invalid translations produce a JSON Pointer even in trusted mode.

## Save and reopen

For direct control, call `session.setLocale('en-GB')` on a session returned by `createFormDocument`. Call `session.setLocale()` to restore the default. Read `session.locale` for the first active language in the fallback chain. Without language settings or a requested locale, the source text is used. Existing single-language projects need no changes.

- Use `session.exportData()` for values and `stringifyFormDocuments(session.exportDocuments())` for all three source files. A compiled schema represents one language.
- With `useDocumentProject`, use `exportArchive(tree.serialize())`, then `readArchive` and `importArchive` to restore a version 1 project with drafts and variants. The host language stays outside the archive.
- When synchronizing the canvas, keep component IDs, option values and column keys stable and unique within their group. Renaming a variant property updates the binding and retains the translations. A combined canvas schema carries settings in `form.i18n` and can group model and UI text in each language entry.

See [JSON import](./json-schema.md#import-documents) and [profiles and extensions](./extensions.md).
