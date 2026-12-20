# @formivue-design/formivue-transformer

Convert a designer tree to a Formivue schema and back, or manage UI, data schema and values as three separate JSON documents.

## Installation

```sh
npm install @formivue-design/formivue-transformer @formivue/core @formivue/json-schema
```

The example imports `@formivue-design/core` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/core
```

## Dependencies

- **Required peers** — `@formivue/core@^3.1.0`, `@formivue/json-schema@^3.1.0`.
- **Installed by npm** — `@formivue-design/core`, `@formivue-design/shared`, `@formivue/actions`.

## Usage

- `transformToSchema(tree, options)` — designer tree →
  `{ schema, form }` (formivue `ISchema`: `x-component`, props,
  `x-reactions`…); the node markers become the schema's components.
- `transformToTreeNode({ form, schema }, options)` rebuilds an editable
  designer tree from a combined export.
- `designableFieldName` and `designableFormName` select the canvas component
  names. Their defaults are `Field` and `Form`.

## Example

Export a workspace as a schema and convert it back to a tree for the designer.

```ts
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { createDesigner } from '@formivue-design/core'

const designer = createDesigner()
const workspace = designer.workbench.ensureWorkspace({ id: 'editor' })
const exported = transformToSchema(workspace.operation.tree)
const tree = transformToTreeNode(exported)
```

The [designer playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/README.md) uses
these APIs for JSON import and export. Applications render the combined
export with [`@formivue-design/formivue-runtime`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-runtime).

## Separate UI, schema and data documents

Document import and compilation use restricted rendering by default.
`parseFormDocuments`, `compileFormDocuments`, `createFormDocument` and legacy
`transformToTreeNode` reject executable rendering settings such as JavaScript
expressions and `x-reactions`. Version 1 of `x-declarative-reactions` is
accepted in field metadata after validation, including inactive branches.
It survives the designer, UI document and schema round trip. Unknown
versions, arbitrary state keys and inline code are rejected.
Use declarative `bindings` for data-driven props.
Restricted rendering keeps layout, presentation and accessibility attributes
on form layouts and keeps presentation and accessibility attributes on native
tags. Submission destinations and Vue refs are removed from component props.
For example, an imported Upload keeps files local when its `action` is removed.
For content explicitly trusted by the application, pass `{ trusted: true }`
to each relevant import and compilation call. Keep this choice outside the
imported JSON.

`transformToFormDocuments(tree)` migrates the designer tree to three separate
documents. For a saved `{ form, schema }` export, use `splitFormSchema(export)`.
The old import and export APIs are also available. A custom expression used as a
data source needs an explicit binding when migrating. The JSON tab in the
designer imports, validates, previews and downloads the three documents.

- `ui.json` contains a versioned component tree. Editors use `bind`, a JSON
  Pointer in their current object or row. Display props use
  `bindings: { rows: { path: '/sales' } }`. Prop paths start at the document root
  unless `scope: 'parent'` is set. Custom prop bindings declare their expected
  JSON types in `types`.
- `data.schema.json` contains a JSON Schema 2020-12 object schema. Table columns
  and chart mappings refer to properties declared in the row schema.
- `data.json` contains the values and may have properties that are used only by
  a display component.

```ts
const session = createFormDocument(
  parseFormDocuments({ ui: uiJson, dataSchema: schemaJson, data: dataJson }),
)

// Render under FormProvider with { form: session.form, retain: true }.
// Pass session.schema and session.scope to SchemaField, and session.formProps
// to the enclosing form layout.
session.replaceData(snapshot, 5)
session.applyPatch({
  baseRevision: 5,
  revision: 6,
  operations: [{ op: 'replace', path: '/sales/0/amount', value: 1350 }],
})

const files = stringifyFormDocuments(session.exportDocuments())
session.dispose()
```

### Inline translations

`ui.json` can set `i18n` at the root and `x-i18n` on individual UI nodes.
Compilation validates these annotations even in trusted mode. Pass a locale to
`compileFormDocuments` or `createFormDocument` to translate UI nodes, component
properties and data schema annotations. Without a locale the compiler
uses `ui.i18n.defaultLocale` when configured, otherwise the source text.

```ts
const dataSchema = {
  type: 'object',
  properties: {
    status: {
      title: 'État',
      'x-i18n': { en: { title: 'Status' } },
      oneOf: [
        { const: 'open', title: 'Ouvert', 'x-i18n': { en: { title: 'Open' } } },
        {
          const: 'closed',
          title: 'Fermé',
          'x-i18n': { en: { title: 'Closed' } },
        },
      ],
    },
  },
}
const { schema } = compileFormDocuments({ ui, dataSchema }, { locale: 'en-GB' })
// With a Select bound to /status and English enabled, the label is Open.
// The value in data.json is still "open".
```

Both the compiled document and the live session expose `availableLocales`,
the canonical tags in `ui.i18n.locales` order, or an empty list without
language settings. Show a picker when this list has at least two entries.

The host selects a language per session. `locale` reports the first active
locale in the resolution chain. With no active language the source text is used.

```ts
const session = createFormDocument(documents, { locale: 'en-GB' })
try {
  session.setLocale('fr')
  const frenchSchema = session.schema
  session.setLocale() // restore ui.i18n.defaultLocale, or source text
  const files = stringifyFormDocuments(session.exportDocuments())
} finally {
  session.dispose()
}
```

A switch reprojects presentation and updates mounted field labels and choices.
The form, draft, revision and conflicts stay in the same session. Pass the new
`session.schema` to the renderer for subsequent mounts. Vue applications can
use `useDocumentPreview({ locale })` from `@formivue-design/data-model` with a
Vue ref. An invalid language tag fails before the session changes. Export the
source documents with `exportDocuments()` to retain every translation. The
compiled schema is a view in one language.

For a combined canvas schema, put the language settings in `form.i18n`.
A field's `x-i18n` entry for each locale can contain `title` and `description`
for the data schema and `field` and `props` for the UI. `splitFormSchema`
separates them. Canvas reconciliation preserves missing annotations by node ID,
typed option value and column key. Use stable, unique keys within each group.

Nested objects and array items follow the same rules. Local references and
resources supplied in `schemaValidation.resources` inherit translations per
property. An exact inherited translation wins over a local fallback. Within
one locale, an annotation next to a reference wins over its target. The
original documents and resources stay unchanged.

Use `oneOf` with `const` for named choices. A plain `enum` contains raw values.
When both are present the labels follow the order and types of the enum
values. For each property the compiler tries the UI translation first, then
the model translation for the same locale, before trying the next locale.
For example, this node overrides the English title and inherits the model
description. It displays “In progress” for `open` and inherits “Closed” for
`closed` if that translation is available.

```json
{
  "id": "status",
  "key": "status",
  "kind": "field",
  "component": "Select",
  "bind": "/status",
  "x-i18n": {
    "en": {
      "field": { "title": "Request status" },
      "props": { "placeholder": "Choose a status" }
    }
  },
  "options": [
    {
      "value": "open",
      "label": "En cours",
      "x-i18n": { "en": { "label": "In progress" } }
    },
    { "value": "closed" }
  ]
}
```

A static option label or column title without an annotation stays explicit.
An annotated or unnamed entry can inherit the matching model title by typed
`const` value or bound row path. Translations never replace data bindings
or properties reserved by a binding contract. Only the compiled presentation
changes. Exported JSON keeps the source text and all locales.

To resolve a single string explicitly, pass the UI layer before the data layer.

```ts
import {
  createDocumentI18n,
  readDocumentTranslations,
} from '@formivue/json-schema'
import { uiTextShape } from '@formivue-design/formivue-transformer'

const language = createDocumentI18n(
  { defaultLocale: 'fr', fallbackLocale: 'fr', locales: ['fr', 'en'] },
  'en',
)
const node = readDocumentTranslations(
  { en: { field: { title: 'Town' }, props: { placeholder: 'Enter a town' } } },
  uiTextShape,
)
const model = readDocumentTranslations({ en: { title: 'City' } })
language.resolve('Ville', node['field.title'], model.title) // Town
```

The node accepts `field.title`, `field.description` and the following keys
under `props` — `title`, `description`, `placeholder`, `label`, `aria-label`, `tooltip`, `help`
and `text`. An option inside `options` or `props.options` may carry its own
`"x-i18n": { "en": { "label": "Train" } }`. Column objects in `props.columns`
can translate `title`. Nested `children` follow the same rules.

### Editing local translations

Use `translationProperties(kind)` to list the supported paths for a `model`,
`ui`, `option` or `column` owner. Only offer paths used by the selected material.
Pass the same contract registry as the compiler and set `controlledBy` when a
reaction or connector supplies the text.

```ts
import {
  createTranslationEditor,
  type UiDocumentNode,
} from '@formivue-design/formivue-transformer'

function editPlaceholder(node: UiDocumentNode) {
  const editor = createTranslationEditor(
    { kind: 'ui', node, property: 'props.placeholder' },
    { i18n: { defaultLocale: 'fr', locales: ['fr', 'en', 'es'] } },
  )
  if (editor.disabledReason) return node
  return editor.apply({
    fr: { mode: 'inherit' },
    en: { mode: 'override', text: 'Your city' },
    es: { mode: 'hide' },
  })
}
```

`source` and `entries` describe local values before inheritance. Inherit
removes the local translation. Hide writes an explicit empty string and
stops fallback. Each call to `apply` validates the batch and returns a new
owner based on the original node. Replace the owner in your draft and
recreate the editor after committing changes.

### Component contracts

Standard components work with the default registry. Add extensions explicitly
when migrating or compiling documents that use additional components.

```ts
import {
  createDocumentContractRegistry,
  createFormDocument,
  transformToFormDocuments,
} from '@formivue-design/formivue-transformer'
import { advancedDocumentContracts } from '@formivue-design/data-schema-advanced'
import { chartDocumentContracts } from '@formivue-design/data-schema-charts'

const contracts = createDocumentContractRegistry([
  advancedDocumentContracts,
  chartDocumentContracts,
])
const documents = transformToFormDocuments(tree, undefined, { contracts })
const session = createFormDocument(documents, { contracts })
```

An extension registers components by name and supplies their data shape and
property bindings. It can declare table columns and a row validator, or
transform component props while migrating and compiling.
`compileFormDocuments` returns resolved dependencies and diagnostics. The
dependency path uses `null` for an array item. A custom component without a
registered contract generates a warning. Typed bindings can still be checked
and a renderer registry can reject unrecognized component names. Duplicate
contracts and unresolved bindings produce errors.

### Bind chart filters to form fields

Declare the row source and the filter bindings in `ui.json`. Both paths
refer to properties described by `data.schema.json`. More than one chart
can read the same filter fields.

```json
{
  "bindings": { "rows": { "path": "/sales" } },
  "props": {
    "filters": [
      {
        "column": "ordered",
        "operation": "dateRange",
        "valueBinding": { "path": "/selection/period" }
      },
      {
        "column": "status",
        "operation": "matches",
        "valueBinding": { "path": "/selection/status" }
      }
    ]
  }
}
```

`dateRange` expects a date column and a field that accepts a pair of dates.
`matches` accepts a scalar or a list of choices compatible with its column.
A filter may also declare a fixed `value`. Supported legacy field expressions
are converted to `valueBinding` when reading a document. The compiler validates
the row source, mapped columns and filter fields, and generates runtime bindings.
Filters limit the chart and its data table while preserving the source rows.
Renaming a column or a filter field in a variant updates its references in
`ui.json`.

The chart runtime and the chart extension use the same JSON mapping catalogue
and row validators for chart-specific rules, including cyclic Sankey flows.
The advanced extension validates DataTable columns and explicitly configured
row keys, as well as questionnaire and stepper branch values.

### Generate a model and prepare variants

`generateFormDataSchema(ui, { contracts })` derives a JSON Schema from a
version 1 UI document. It combines the expectations of the fields and
display bindings, including columns used only by a table or chart. The same
registry is used for generation, migration, and compilation.

```ts
const project = createFormDocumentProject(JSON.parse(uiJson), { contracts })
const withVariant = createFormDocumentVariant(project, 'Sales API')
const { project: renamed, impact } = renameFormDocumentProperty(
  withVariant,
  'Sales API',
  { path: ['sales', null, 'amount'], key: 'sales_amount' },
  { contracts },
)
const exported = stringifyFormDocuments(
  exportFormDocumentVariant(renamed, 'Sales API', { contracts }),
)
const imported = createFormDocumentProject(parseFormDocuments(exported), {
  contracts,
})
```

Pass a migrated canvas export or an imported three-document bundle to
`createFormDocumentProject` to use its existing schema and data. Pass an
existing variant name as the third argument of `createFormDocumentVariant`
to duplicate its schema, values and renames.

Use `null` to rename a property in every item of a repeated array.
`renameFormDocumentProperty` returns the affected component IDs and path
change after validating the candidate schema, bindings and values. Variants
share a canonical UI and materialize their bindings when exported.
Collisions and dependencies that cannot be rewritten report diagnostics
before a new project is returned. `reconcileFormDocumentProject` checks a
new canvas export against all saved variants and reports changes to
bound fields by component ID.

Renames and moves also update version 1 `x-declarative-reactions` in
`node.field`. For example, renaming `sales[].amount` to `price` changes the
aggregate source `sales.*.amount` to `sales.*.price` and the row reference
`amount` to `price`. Affected reaction owners appear in `impact.componentIds`.
Ambiguous addresses, captures of unresolved references and paths that would
leave a row fail with `ambiguous_reaction_path`. Nonempty executable
`x-reactions` block variant path changes with `unresolved_ui_expression`.
Review those scripts manually before changing the model.

### Move a property between objects

```ts
const { project: moved, impact } = moveFormDocumentProperty(
  project,
  'Sales API',
  { path: ['sales', null, 'amount'], to: ['sales', null, 'metrics', 'amount'] },
  { contracts },
)
```

The operation moves the property schema and the value in every affected
record. It preserves applicable `required` rules and rewrites supported
structured bindings. The impact reports the new objects and the affected
components and dependencies. The playground shows this report before
confirming the move in the variant draft.

Rows contracts accept `bindings.rows.columnPaths`, a map from logical column
names to row-relative JSON Pointers. For example,
`"columnPaths": { "amount": "/metrics/amount" }` lets a chart or DataTable
keep its existing column configuration. Runtime consumers receive projected
rows. The editable array, its row identity and the exported values retain
their original nested structure.

A move stays in the same root record or in each item of the same array.
Collisions, shared definitions on the affected path, editable array key moves
into nested objects and rules that cannot be migrated produce diagnostics
before the project is updated.

### Reconcile canvas changes in the playground

Generate from the canvas to compare the current bindings by stable component
ID. For a field renamed in the same canvas object, each variant can retain
its key or use the canvas key inside its current object. The review replays
previous moves before applying the choice.

- An addition can use the canvas key, use a free key ending in `_canvas`,
  or be deferred in a variant. Reusing an existing key validates its schema
  and values against the new control.
- A removal can keep its current control in a variant or detach the control.
  Its schema, values, and surviving data bindings are preserved.
- A type change can keep the current control or adopt the canvas control.
  When the new type reuses an occupied key, the previous schema and values
  are archived together under a free key ending in `_previous` in the same
  object. Existing keys are preserved, including when the change affects
  every item of an array.

The review validates the base and all saved variants before adopting the
canvas. A collision or a schema rule that cannot be migrated leaves the
project and its drafts intact. A draft is migrated using the same decisions
and its own schema, values and path changes. The last applied preview stays
available until the draft is applied. The three JSON files contain the
effective UI, constraints and values, including detached and archived
properties, and can be imported again for editing or rendering.

In the playground, **Export project** in **Data model** downloads a single
`formivue.project.json` with the current canvas, base model, all variants,
selected variant, all drafts and last applied preview. Draft documents are
stored as text so unfinished JSON can be edited after import. Confirmed
reconciliation decisions travel with variant and draft path changes,
UI overrides, and preserved data properties.

An open reconciliation review travels with its proposed canvas and
unconfirmed choices. Import reopens it for confirmation. A review made
against an older version of the project or canvas requires regeneration
before its choices can be applied.

Use **Import project** to validate the archive and review the replacement
before opening it. The archive is meant for resuming work in the designer.
The three individual JSON documents remain the format for rendering or
sharing one variant.

### Project constraints onto the form

The document compiler projects numeric ranges, integer input, increments,
choices and collection limits onto compatible controls. The data document
validates the original JSON Schema and reports errors by field path, including
patterns and Unicode string lengths. Existing values keep their original
types. A schema default on an array item can initialize a newly added row.

The playground exposes the visual editor on the `data.schema.json` document
tab. It edits the same draft as the JSON source view and uses the same
validation when applying or downloading the three documents.

The application supplies the transport. A patch applies to the last accepted
remote revision and publishes only if its entire result is valid. Display
bindings read the latest valid data. Editors keep their draft and track
overlapping changes in `session.conflicts`. Configure a `rowKey` on editable
arrays to match records across remote insertions, deletions and moves.
`resolveConflicts(true)` keeps the draft. `resolveConflicts(false)` resets the
draft to the latest remote snapshot. `session.form.validate()` and
`session.form.submit()` check the complete draft.

## Host extensions

Use `createExtensionRegistry` once per host configuration. Each
`FormivueExtension` has a unique nonempty `id`. Contributions are optional.
The generic parameters describe runtime materials, canvas components,
settings sections and editors. The transformer has no Vue dependency.

```ts
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'

const registry = createExtensionRegistry([
  {
    id: 'meter',
    materials: { Meter: MeterInput },
    components: { Meter: MeterDesigner },
    palette: [{ title: 'Measures', sources: [MeterDesigner] }],
    settings: { UnitEditor },
    sections: [{ id: 'meter-units', title: 'Units' }],
    documentContracts: [meterContracts],
  },
])
```

Pass materials to SchemaField, components to the canvas, settings and sections
to SettingsForm, and documentContracts as the document API's contracts option.
Standard document contracts are included. Palette groups and sections follow
registration order. Duplicate names within each component map, duplicate
section IDs and conflicting document contracts fail during composition.
Register the host's own entries in the same list to check them for conflicts.

Keep executable extensions in application code. Persist component names and
settings in the schema. The Vue Field canvas shows an unresolved component
by name and preserves the node for a later session. Document validation
still reports unknown components. See the [playground integration](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/extensions.ts).


### Inspecting translation provenance

`translationPreview(target, options)` returns a function that resolves the
saved values or a complete set of draft rows in configured locale order.
Each result identifies the effective text, owner, matched locale (absent for
source text), reference or composition route, and the model pointer when
inherited. An external resource also has an `external` URI.

```ts
import { translationPreview } from '@formivue-design/formivue-transformer'

const preview = translationPreview(
  {
    kind: 'ui',
    node: {
      id: 'city',
      key: 'city',
      kind: 'field',
      component: 'Input',
      bind: '/city',
    },
    property: 'field.title',
  },
  {
    i18n: { locales: ['fr', 'en'], defaultLocale: 'fr' },
    model: {
      root: {
        type: 'object',
        properties: {
          city: { type: 'string', 'x-i18n': { fr: { title: 'Ville' } } },
        },
      },
      binding: ['city'],
    },
  },
)
preview()[1] // model, fr, Ville, /properties/city
preview([{ locale: 'en', mode: 'hide' }])[1] // ui, en, empty text
```

### Calculate translation coverage

`createTranslationReport({ ui, dataSchema }, options)` returns `records` and
`coverage` for the languages declared in the UI document. Records identify
the target property, the effective text and its origin. Each language has
separate counts for `explicit`, `hidden`, `inherited`, `fallback` and `missing`.
Use `covered / total` when `total` is positive. Only local translations and
explicit hides count as covered. Pass the same component contracts and
schema resources used to compile the form.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/formivue-transformer) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/formivue-transformer) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
