# Multilingual forms

A travel request stores `"train"` in every language. The traveller sees **Train** in French and **Rail** in English. Switching languages keeps the current destination, validation state and unsaved edits. The host chooses the language independently for each form. The designer interface and the language of validation messages have their own settings.

## Choose a language in the playground

Select the root **Form** in the outline. In the properties panel, open **General → Languages**.

1. Add language tags such as `fr`, `en-GB` and `es`. Use the arrows to change the preview order.
2. Choose a default language and an optional fallback for missing translations. The default language also serves as the fallback unless you choose another one.
3. Click **Apply** to update the canvas, `ui.json` and the preview together.

Deactivating a language keeps its translations. Add the same tag again to restore them. If you deactivate the default language, the first remaining language becomes the default.

You can also open `ui.json` in **Project JSON files**. Add `i18n` at the root as shown below, click **Apply to preview** and open **Preview**. The **Form language** picker also appears in **Data model → Test data**, where it uses the selected variant’s draft.

Languages appear in `i18n.locales` order. Two to four languages use individual buttons. Five or more use a dropdown. The picker stays hidden for a single language or no configuration. Extra translations in the data schema do not add languages to the picker.

The preview starts in the default language. Switching keeps edits in place and leaves `defaultLocale` and the designer language unchanged. Importing another archive resets the choice.

## Manage translations across the form

Select **Translations** using the globe in the canvas toolbar. The heading
identifies the base model or selected variant and indicates whether a draft
is open. For a form with fewer than two languages, choose **Form languages**
to reach the root settings.

Each language card reports coverage across the form. Divide the number of
local translations and explicit hides by the total number of tracked
properties. For example, six translations and two hides out of ten properties
give **80%** coverage. Empty optional descriptions with no translation do not
count. Filtering the list leaves these percentages unchanged.

| State      | Displayed text                                                                  |
| ---------- | ------------------------------------------------------------------------------- |
| Translated | A local translation in the selected language                                    |
| Hidden     | An explicitly empty local string                                                |
| Inherited  | A translation in the same language from the model, a reference or a composition |
| Fallback   | Text from another language, including a parent language                         |
| Missing    | No translation resolved, so the source text appears when available              |

Click a language card or select a language. Combine **Origin** and **State**
to find, for example, translations inherited from a reference. Search for
text, component names or JSON paths regardless of case or accents.
**Reset** clears all filters.

Select a result to open the corresponding property or matrix cell in that
language. **Open definition** takes you to the local model text that supplied
the translation. External resources remain read-only. While a draft is open,
component links lead to `ui.json`. Apply or discard the draft to resume
editing translations in the properties panel.

## Edit multiple translations or exchange a CSV file

In **Translations**, filter the rows first. For example, choose `en` and
**Missing** to find English texts to complete.

- **Bulk edit** opens all matching rows across all pages. Edit individual
  texts or choose **Fill all**, **Copy sources**, **Inherit all** or **Hide all**.
  Check the language filter before applying one text to many rows.
- **Export CSV** downloads the same results as `translations.csv`. Import
  columns as text in your spreadsheet. Keep the header and edit only `text`
  and `action`. The `current` column shows the displayed text, which may come
  from inheritance or a fallback.
- **Import CSV** reads every row in the file regardless of the current filters.
  Use UTF-8 with comma or semicolon separators. You can remove rows that
  should stay unchanged.

| `action`   | `text`        | Effect                                                                                 |
| ---------- | ------------- | -------------------------------------------------------------------------------------- |
| Blank      | Nonempty text | Sets a local translation                                                               |
| Blank      | Blank         | Keeps existing inheritance or hiding. Rejects removal of an existing local translation |
| `override` | Nonempty text | Sets a local translation                                                               |
| `inherit`  | Ignored       | Removes the local override                                                             |
| `hide`     | Ignored       | Explicitly hides the text                                                              |

The preview compares **Before** and **After**. It also lists indirect changes,
such as a new English translation used as a fallback in another language.
The **Apply** count includes direct changes only. Review and apply the batch
or cancel it. A single undo restores all affected texts.

A duplicate row, missing target, changed source or different variant blocks
the whole batch. Correct the reported rows or export a fresh file. Apply
or discard pending drafts before resuming bulk editing.

## Translate a component in the properties panel

With at least two active languages, select a field on the canvas. Click the translation icon next to its title, description or placeholder. You can also expand **Translations** to find all supported settings for the component. Each counter shows non-empty local translations out of all active languages. Locked properties explain which binding or reaction controls their text.

Enter translations and click **Apply**. **Inherit** removes the view override. **Hide** displays an empty string even when a fallback translation exists. **Cancel** closes the dialog without changing the form.

For example, the model can use “City” while a single field displays “Departure city”. The exported UI node stores this override in `x-i18n.en.field.title` and its placeholder in `x-i18n.en.props.placeholder`. The model keeps its original title.

## Translate the data model

With at least two locales in `ui.json`, select a field, object or array
item in the model tree. Open **Translations** to compare languages or
use **Translate** next to the title or description in **General**.
**Apply** updates `x-i18n` in the `data.schema.json` draft and preserves
the source text and translations in inactive languages.

A **1/3** badge means that one of three languages explicitly translates
or hides every text present on that node. An absent description does
not reduce the count. Inherited and fallback values still count as missing.
Choose **Missing translations** for all languages or a specific locale.
Searching within these results keeps parent nodes visible.

## Understand the displayed text

The quick editor and **Translations** tab show the effective text and its
origin for each language. For example, **Data model · Reference · Fallback ·
en** means that the text comes from a referenced definition in English.
The pointer below the text identifies the supplying node. **Source** indicates
the original text used when no translation matches.

Choose **Inherit** to see what the model supplies when you remove a UI
override. Edit the fallback text to preview changes in other rows before
applying. **Hide** stops fallback. A field title override stays local to
that view.

**Open definition** shows the local node’s translations in the model.
Apply or reset any pending edits first. In model settings, use **Previous
field** to return to the original field. Registered external resources are
read-only. You can customize the text on the referring field.

## Translate choices and options

In model settings, open **Validation** or **Translations** and choose
**Translate choices**. Each `oneOf` branch with a `const` has a row.
For a referenced branch the translation stays local to the branch.
A plain `enum` only stores values. Supply UI options or use `oneOf` branches
with `const` and `title` for named choices.

In component properties, **Translations** offers separate matrices for field
options and `props.options` when both exist. Parent paths identify nested
options. The first column displays the source and read-only JSON value.
For example, `1` and `"1"` remain distinct.

Enter labels in the language columns or choose **Inherit** or **Hide**.
**Apply** validates the whole matrix. If you opened it from **Configure**,
confirm the list with **OK** too. Canceling the list discards its translations.
Moving or removing options keeps each remaining label with its own value.

## Translate columns and groups

In **DataTable** or **TableTransfer**, choose **Translate columns** under the
columns setting or in **Translations**. The matrix identifies each group,
its parents and the leaf keys. Each row has its own translations.
Keys, row data, filters and sorting stay unchanged.

For example, this group in `props.columns` displays “Sales” in English.
The `total` column can inherit its English title from the model through
`bindings.rows.columnPaths.total`, for example `/metrics/amount`.

```json
[
  {
    "title": "Ventes",
    "x-i18n": { "en": { "title": "Sales" } },
    "children": [
      {
        "key": "total",
        "title": "Montant",
        "x-i18n": { "fr": { "title": "Montant" } }
      }
    ]
  }
]
```

Groups never read row values. Removing the last annotation from a column
restores its explicit UI title. In **ArrayTable**, select each **Column**
node and translate its title. **Matrix** and **MatrixTable** axes use
`label` and are outside this title matrix.

## Apply and undo translations

In the properties panel, **Apply** updates the component, JSON and preview
together. In the model tree, the JSON editor shares the same draft until you
click **Apply to preview**. If the canvas structure has also changed, use
**Generate from canvas** to review those changes before translating.

Applying translations creates one **Update translations** history entry.
Undo, redo or select a history entry to restore the texts and preview together.
Test input stays available when only translations change. **Inherit** removes
the UI override shared by all variants. Each variant keeps its own model texts.

Finish any pending reconciliation and resolve drafts in other variants before
publishing. If a conflict occurs, the dialog keeps your edits visible. Copy
the text before closing the dialog if you need to switch panels. Apply or
discard the conflicting draft, then try again.

## Translation workshop

Run `pnpm start:playground` at the repository root and open the [translation workshop](http://127.0.0.1:3004/?demo=business&bundle=business&translations=1). The travel request guide also links to the workshop. It saves changes in a separate local project. Each button opens the manager with preset filters.

1. **Inheritance**. Follow the definition of the French title **Voyageur**. Edit the title in the data model and check that the bound field displays the new text.
2. **Fallback**. The Spanish **Train** option uses the English label. Open the result, enter **Tren** in the `es` column and apply. Check the Spanish label and the stored value `rail` in Preview. The result leaves the **Fallback** filter. Undo the edit to repeat the exercise.
3. **Hidden hint**. Replace the hidden placeholder with **Nombre completo**. Clear the prefilled name in the Spanish preview to reveal the hint.
4. **Bulk edit**. Export the filtered results as CSV. Edit one translation, import the file and compare the old and new texts. Apply and export the project. Reopen the archive and check the active variant and its translations. Export a fresh CSV **after** applying the changes. Importing it unchanged should produce zero changes.

### Check keyboard and screen reader access

Using NVDA or VoiceOver, open **Translations** from the toolbar with the keyboard. Listen for the dialog and search field names. Use Tab and Shift+Tab to reach the language cards and filters. Change the state and listen for the result count. Open an option and check that the cell identifies its language. Press Ctrl+Enter or ⌘+Enter to apply the matrix.

In bulk editing, check that focus moves to the heading of each step. **Cancel** returns to the manager controls. Escape then closes the manager and returns focus to the globe. In a project with one language or none configured, check that the manager offers language settings and Preview hides the language picker.

## Try the travel form

Copy the four files from `examples/multilingual` into the same directory in a Vue 3.5 application using Vite. The example uses the standard Input and Select components available in Light, Standard, Business and Full.

```sh
npm install @formivue/core @formivue/vue @formivue/json-schema @formivue-design/formivue-runtime @formivue-design/formivue-transformer @formivue-design/data-model
```

With `<TravelForm />`, the built-in picker follows the languages in `ui.json`. Pass the `locale` prop to control the language from the host instead.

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

If the expected locale is missing, [check the active preview source](./preview.md). A saved variant or draft can have its own list of locales.
