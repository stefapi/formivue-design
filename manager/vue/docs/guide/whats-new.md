# Formivue 3.2

Version **3.2.0**, released on December 21, 2026, covers all 45 packages. The form engine exposes field focus and blur events. [Validators](./validation.md) accept synchronous schemas with `safeParse`, including Zod Mini.

In an expense list, you can filter rows for totals, calculate subtotals by category and distribute rounding differences. The [rule debugger](./api/rule-debugger.md) lets you replay HTTP responses and compare results by row key.

## Recent designer changes

- **Preview follows the canvas.** Test unsaved changes immediately. The [source selector](./preview.md) also opens saved versions and unpublished JSON drafts. Madrid and Paris have distinct layouts in the travel example.
- **Edit a form in several views.** Preview localized samples before insertion. Configure options, validation and styles in the panel. Edit [Form.vue, TSX and project JSON](./designer.md#understand-project-files) alongside the graphical editors.
- **Review translations.** Configure languages, inspect inherited labels, translate nested options and column groups, then [review CSV changes](./document-languages.md) before applying them.
- **Automate field updates.** Use [declarative reactions](./reactions.md) for nested conditions, totals, dependent lists and workflow results. Inspect changes and replay a simulation offline.
- **Build click sequences.** Combine validation, branching and shared actions. Move between the panel, tree and JSON in the [six-button exercise](./action-walkthrough.md).
- **Test integrations.** Assemble a [POST body](./structure-editor.md), inspect the resolved request and map a response. Reuse earlier results in [approval workflows](./business.md).

## Platform and packaging

- Vue bindings target Vue 3.5. The engine also supports headless use.
- Packages expose ESM and TypeScript declarations through their public exports.
- The workspace uses Node 24, pnpm 10.34.11 and TypeScript 6.
- Public packages in the Changesets fixed group share one version.

## Rendering and editing

Use `@formivue-design/formivue-runtime` for the standard schema registry and
its Tailwind sources. The visual designer assembles canvas metadata and
settings from `formivue-vue` with the same runtime bindings. See
[Render a designer export](./json-schema.md#render-a-designer-export).

For a data model project, the designer manages `ui.json`, `data.schema.json`
and `data.json` together with variants, drafts and project archives. The
transformer provides restricted import and compilation entry points.
[Import documents](./json-schema.md#import-documents) describes the policy
for declarative bindings and trusted JavaScript.

## Engine and validation

- `FormPath` traverses own properties in concrete and destructured paths.
  See the [utilities guide](./utilities.md).
- `compileDataValidator` and `createDataDocument` support Draft 2020-12
  validation, JSON Patch and document revisions.
- `zodValidator` from `@formivue/validator/zod` adapts Zod rules to a field.
  See [validation](./validation.md) and
  [ecosystem bridges](./ecosystem-bridges.md).

## Explore Formivue 3.2

[Run the seven demos](./demos.md), [test a project template](./designer.md) or [choose a profile](./extensions.md).
