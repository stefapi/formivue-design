# @formivue-design/data-model

`useDocumentProject` manages the base model, variants, draft documents and
reconciliation reviews for a designer canvas. Pass the component contracts
used by the application and a callback that applies the documents to the
preview. `useDocumentPreview` supplies this callback when the application
uses a Formivue document session. Data-only updates reuse the preview form
and report conflicts. Reordering JSON object keys also reuses the session
and preserves local input. Call `preview.clear()` when closing the preview
or unmounting its owner.

## Installation

```sh
npm install @formivue-design/data-model vue@^3.5.0
```

The example imports `@formivue-design/core` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/core
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Optional peer** — `@babel/types@^7.29.11` for strict Vue declaration checks.
- **Installed by npm** — `@formivue-design/core`, `@formivue-design/data-schema-editor`, `@formivue-design/formivue-transformer`, `@formivue-design/structure-editor`, `@formivue-design/vue-ui`, `@formivue/core`, `@formivue/json-schema`, `@formivue/shared`.

## Usage

Create a workspace, generate the project documents and serialize an archive. This example uses browser storage and keeps the preview session separate from the saved files.

```ts
import {
  useDocumentPreview,
  useDocumentProject,
} from '@formivue-design/data-model'
import { createDesigner } from '@formivue-design/core'

const designer = createDesigner()
const tree = designer.workbench.ensureWorkspace({ id: 'editor' }).operation.tree
const preview = useDocumentPreview({})
const model = useDocumentProject({
  documentOptions: {},
  applyPreview: preview.apply,
  persistence: {
    read: () => localStorage.getItem('my-form-project'),
    write: (state) => localStorage.setItem('my-form-project', state),
  },
})

model.generate(tree)
const archive = model.exportArchive(tree.serialize())
```

The session can run in memory by omitting `persistence`. The archive contains
the canvas, applied documents, drafts and any pending reconciliation choices.
`parseDocumentProject` and `stringifyDocumentProject` provide independent
access to the version 1 archive format.

Optional JSON documents live in `state.extensions` and follow the project
through local persistence and archive export. Supply `extensionValidators`
to `useDocumentProject`, keyed by document name. A validator must throw
on invalid input. Use `model.setExtension(name, document)` to store a snapshot,
`model.extensions.value?.[name]` to read it and `undefined` to remove it.
Use `model.setExtensions(changes)` to validate and persist related entries
in one update. The `model.appliedUi` computed ref exposes the last applied UI
stored in the project. A host may run a different preview. To start on the
canvas, skip `model.restorePreview()` and set `explicitPreviewOnly: true`
so translation edits and history navigation do not activate JSON previews.
List `model.previewSources.value` and call the selected entry's `read()`
inside a try/catch to resolve a base, variant, draft or applied snapshot
without changing the editor selection. Validate the snapshot before replacing
the current preview.

Enable `preserveVariantDataDrafts` to carry inactive variants’ data text
through translation edits, undo and redo. Only drafts with unchanged generated
UI, schema and bindings qualify. Other drafts still block translation edits.
`parseDocumentProject` accepts the same validators as its third argument.
Documents without a registered validator remain inert JSON. Opening a
version 1 archive without extensions clears any previously active extensions.

Project archives and JSON documents use restricted rendering by default.
For explicitly trusted content, pass `{ trusted: true }` in the project and
preview options and to the JSON editor's `trusted` prop. Archives cannot set
this option. The playground asks for confirmation and resets the choice on
reload.

### Reaction documents in archives

The `formivue.designer-project` envelope and saved state stay at version 1.
A field's `x-declarative-reactions` has its own version. Only
`{ "version": 1, "entries": [...] }` is supported. Convert unversioned
or experimental documents before import. There is no automatic conversion
from executable `x-reactions`.

Import checks the canvas, applied documents, variant history and overrides,
and parseable UI drafts. Trust allows executable metadata but still requires
valid declarative documents. Incomplete JSON drafts remain editor text.
A saved variant replays its path changes against the canonical UI when
opened. Light and Standard preserve the same data as Business and Full
without loading the visual reaction editor.

The package declares `vue` as a peer and `@babel/types` as an optional peer
for type checking. Vue 3.5's compiler declarations reference Babel types.
When checking dependency declarations with an isolated `node_modules`
layout, add `@babel/types` to the consuming project alongside `vue`.

## Host language

Pass a locale string or a Vue ref to select a language for the preview.
The ref is watched in the calling Vue scope. Bind the current document's
`schema` to the renderer so new fields also use the selected language.

```ts
import { ref } from 'vue'
import { useDocumentPreview } from '@formivue-design/data-model'

const documents = {
  ui: {
    version: 1 as const,
    i18n: { locales: ['fr', 'en'], defaultLocale: 'fr' },
    nodes: [],
  },
  dataSchema: { type: 'object' as const },
  data: {},
}

const locale = ref<string | undefined>('fr')
const preview = useDocumentPreview({ locale })
preview.apply(documents)
locale.value = 'en-GB'
```

For imperative control, call `preview.setLocale('en-GB')`. Calling
`preview.setLocale()` restores the document default. Language changes keep
the current form and unsaved data. The host choice persists across document
replacements and stays independent of the designer language.

## Model panel

Import `DataModelWidget` from `@formivue-design/data-model/ui` and include
`@formivue-design/data-model/styles.css` in the application stylesheet. The
panel includes the schema and test-data views, reconciliation review and
archive controls. Configure Tailwind to scan the package's `dist` directory
and the schema editor sources alongside the other designer packages.
The [playground stylesheet](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/styles.css)
shows the required source list.

Pass the canvas tree, project session, document options and application locale
to the panel. The application handles archive installation and navigation to
the canvas or JSON documents. The optional `preview` slot receives the draft
form, compiled schema and binding scope for the application's renderer.

`DocumentEditorWidget` from the same entry edits, imports and downloads
`ui.json`, `data.schema.json` and `data.json`. Wire `draft`, `onDraft`,
`onReload` and `onApply` to the project to share its draft with the model
panel. The optional `legacy` slot adds an editor for the combined Formivue
JSON format. Set `showVisualSchema` to `false` when the application already
provides the visual schema editor in the model panel.

## Editing JSON

`DataModelWidget` synchronizes the schema tree with the JSON source for the
selected variant. `DocumentEditorWidget` uses the same text controls for all
three files. Invalid JSON remains editable. Duplicate keys and numbers
that would lose precision block conversion. Choose **Restore last valid
JSON** to return to the last accepted text in the current editing session.
Schema validation and UI compatibility still run before preview.

Both widgets accept an optional `loadMonaco` callback returning the host's
Monaco API promise. The textarea remains available when the callback is
absent or loading fails.

## Link translation history

After mounting the workspace, connect its root tree to the project. Provide
the same document options to the preview and the project.

```ts
const preview = useDocumentPreview(options)
const project = useDocumentProject({
  documentOptions: options,
  applyPreview: preview.apply,
  applyTranslationPreview: preview.applyTranslations,
  clearTranslationPreview: preview.clear,
})
const disconnect = project.connectTranslations(engine.getCurrentTree())
```

Pass `project.commitTranslation` to the `commitTranslation` prop of
`SettingsForm`. Use `project.apply` to publish the shared model or JSON draft.
Translation-only changes join canvas history. A pending reconciliation or
another draft blocks the transaction. Observe `translationError` for rejected
canvas edits or history navigation. Watch `translationRevision` after rendering
to persist the synchronized canvas. Call `disconnect()` on unmount.
History stays local to the workspace and is excluded from project archives.

## Review translation coverage

Mount `TranslationManager` from `@formivue-design/data-model/ui` with `tree`,
`model` (the project session) and the designer `locale`. The host handles
`onConfigure` for language settings, `onJson` for invalid documents and
`onNavigate(record)` for selecting a property. A model record uses its
schema pointer. A component record includes a component ID, the designer
setting path and, for matrix entries, the nested item path.

Call `project.translationReport(tree)` to read the current draft or variant
without applying changes. A project with no files uses the current canvas.

## Review a batch or exchange CSV

The manager includes bulk editing and CSV exchange. For a custom UI, use
the same project session and the public helpers below.

```ts
import {
  parseTranslationCsv,
  stringifyTranslationCsv,
  translationRows,
} from '@formivue-design/data-model'

const { records } = project.translationReport(tree)
const rows = translationRows(records, project.selected.value)
const csv = stringifyTranslationCsv(rows)

// Start a session before editing or reading a file.
const batch = project.beginTranslationBatch()
const review = batch.review(parseTranslationCsv(csv))
// Display review.issues and review.changes before enabling confirmation.
if (review.count > 0 && confirmed) review.apply()
```

Only `text` and `action` are editable. A blank action accepts new text and
preserves untouched rows. Use `inherit` to remove an override, `hide` to
suppress the text or `override` to require a nonempty local translation.
A failed review cannot be applied. Changes to the canvas or active project
invalidate a pending review. Supply `translationReactionWrites` from
`@formivue-design/vue-settings-form` in the project options to protect
settings controlled by canvas reactions.

## Additional entry points

- `@formivue-design/data-model/ui` — Import the data model and document editor widgets.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/data-model) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/data-model) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
