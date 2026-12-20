# @formivue-design/formivue-setters

Add editors for reactions, data sources and validation to the designer’s properties panel. The editors use plain text by default and support the optional Monaco extension.

## Installation

```sh
npm install @formivue-design/formivue-setters vue@^3.5.0 @formivue/core @formivue/json-schema @formivue/reactive @formivue/reactive-vue @formivue/shared @formivue/vue
```

The example imports `@formivue-design/vue-settings-form` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/vue-settings-form
```

## Dependencies

- **Required peers** — `vue@^3.5.0`, `@formivue/core@^3.1.0`, `@formivue/json-schema@^3.1.0`, `@formivue/reactive@^3.1.0`, `@formivue/reactive-vue@^3.1.0`, `@formivue/shared@^3.1.0`, `@formivue/vue@^3.1.0`.
- **Formivue dependencies** (installed by npm) — `@formivue-design/core`, `@formivue-design/formivue-vue`, `@formivue-design/i18n-editor`, `@formivue-design/structure-editor`, `@formivue-design/vue`, `@formivue-design/vue-settings-form`, `@formivue-design/vue-ui`.
- **Third-party dependencies** (installed by npm) — `@lucide/vue`, `classnames`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/formivue-setters/dist';
@source '../node_modules/@formivue-design/i18n-editor/dist';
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

## Reaction compatibility

Call `inspectReactionCompatibility(value)` before opening a custom editor.
An `editable` result with `partial: true` means the built-in dialog edits
dependency rows, supported state expressions and action code while retaining
other settings outside the draft. In `preserve` mode it emits no update.
The reason identifies a list, function, expression, incompatible dependencies,
state or unsupported input. Inspection never authorizes script execution.
Restricted imports still reject `x-reactions`.

## Visual reaction editor

Register the optional designer dialog to add **Visual editor** next to **Code
reactions** in the field settings. The playground loads this extension on
demand in the Business and Full profiles.

```ts
import { ReactionEditorKey } from '@formivue-design/formivue-setters'
import { DesignerReactionEditor } from '@formivue-design/formivue-setters/reaction-editor'
import '@formivue-design/structure-editor/styles.css'
import '@formivue-design/formivue-setters/expressions.css'
import '@formivue-design/formivue-setters/reaction-editor.css'

app.provide(ReactionEditorKey, DesignerReactionEditor)
```

Choose a blank reaction or a template for visibility, a numeric threshold
or a calculation. Select a source and apply the template. The editor asks
before replacing a populated draft. Select a tree node to edit its alias,
property or typed expression. Use the arrow keys to navigate, Alt with Up
or Down to reorder siblings, and Shift+F10 to open the context menu.
The diagnostics panel can focus the first invalid control.

In the execution order bar, use Left and Right to select a reaction,
Home and End to jump to either end, and Alt with Left or Right to reorder.
The focused button follows the moved reaction. The travel request guides in
[English](https://github.com/stefapi/formivue-design/blob/main/manager/vue/docs/guide/reactions.md)
and [French](https://github.com/stefapi/formivue-design/blob/main/manager/vue/docs/fr/guide/reactions.md)
show dependent lists, line calculations and offline replay.

For numeric fields, **Rounded column total** starts with a sum rounded
to two decimal places. Pick a column of the whole form or of a list in
the current row. The expression inspector also offers average, minimum,
maximum and row count. Enter a JSON array such as `[1.005, 1.005]` in the
preview to compare **Round each row** and **Round final result**.
Selecting **Round** around an existing formula keeps its operands.

Use **Add reaction** and **Duplicate reaction** to build an ordered list.
**Move up** and **Move down** change the order for matching events. Choose
**Target another field** to write to an allowed field or a field in the
current row. The original field still owns the events. **Choose events**
shows the ten supported events and the editor summarizes active triggers.

Supply `published` on `DesignerReactionEditor` to list read-only context and
workflow sources. For example, `{ scope: 'steps', path: 'review.actor', type: 'string' }`
appears as `$steps.review.actor`. Use the source in a condition, action or
dependency. An unavailable source blocks saving until the reference is
corrected. The host separately publishes authorized values to the form with
`setReactionContext` from `@formivue/json-schema`.

Pass connector summaries through the `connectors` prop. Under **Remote source**,
select a connector that maps to this field’s value or options. Edit its inputs,
body and response mapping in the connector builder. Set the reaction condition
to gate the request. For GET, **Follow input changes** enables a configurable
delay (300 ms by default). Activate tracking in preview or run a manual
request. POST requires a click for every submission.

Open **Offline simulation** to replay the current draft with other reactions
in the form. Choose a trigger, edit the JSON sample and click **Replay offline**.
Use `values` for field data, `properties` for keys such as `note#visible`,
`published` for scoped paths and `responses` for mapped connector results.
Each run starts from the sample. It cannot change the designer document.
Supply `writers` to include business rules in the conflict analysis.

**Save reactions** checks the entire list, including sources, target types
and the versioned data contract. Each reaction needs an action or a remote source.
Delete every reaction to confirm an empty list. Cancelling leaves the field
unchanged. Saving writes `x-declarative-reactions` to the designer node.
Preview and exported schemas use the same runtime. The separate code editor
owns `x-reactions`.

Open **JSON** to edit the versioned document, or **Edit JSON** on a blank
field. The expression inspector also accepts JSON for the selected condition
or formula. Valid edits update the visual draft immediately. Invalid input
keeps the previous tree intact and prevents saving. Correct it or choose
**Restore last valid JSON**. The editor preserves accepted whitespace until
a visual edit changes the document.

The designer uses the registered code editor loader when available. For a
custom host, pass an optional `loadMonaco` function to `ReactionSequenceEditor`,
`ReactionEditor` or `ExpressionBuilder`. Monaco loads only when selected.
The text area works without a loader and remains available if loading fails.

For a custom host, mount `ReactionSequenceEditor` from the same entry with
a `context` and an optional `initial: ReactionEntry[]`. Supply readable
variables in `context.sources` and writable fields in `context.targets`.
The `confirm` event returns the whole ordered list. Store it as
`{ version: 1, entries }` on the field. See the
[trigger contract](https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/docs/reactions.md#visual-reaction-sequences).

To edit one reaction body, mount `ReactionEditor` with a
`context` and an optional `initial` reaction document. Handle `confirm`
to receive a detached document and `cancel` to dismiss the transaction.
Mount a fresh editor for each transaction. The host can update the context
while editing to invalidate removed sources. Use `fieldContext(node, locale)`
to build the default catalog or provide your own allowed sources.

## Visual expression builder

Use the optional Vue entry to edit a typed expression with `v-model`.
The example calculates the total of a line. Change the test inputs to update
the preview. The editor keeps these values separate from the JSON expression.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import {
  ExpressionBuilder,
  type Expression,
} from '@formivue-design/formivue-setters/expressions'
import '@formivue-design/structure-editor/variables.css'
import '@formivue-design/formivue-setters/expressions.css'

const sources = [
  { scope: 'row', path: 'quantity', type: 'number' },
  { scope: 'row', path: 'price', type: 'number' },
] as const
const formula = shallowRef<Expression>({
  kind: 'binary',
  op: 'multiply',
  left: { kind: 'ref', scope: 'row', path: 'quantity' },
  right: { kind: 'ref', scope: 'row', path: 'price' },
})
</script>

<template>
  <ExpressionBuilder
    v-model="formula"
    expected-type="number"
    :sources="sources"
    locale="en"
  />
</template>
```

Supply only permitted sources. The optional `read(reference)` prop replaces
manual samples. Use a side-effect-free reader of local test data. The preview
runs when inputs change. The same entry exports
`previewExpression(input, sources, read?, expectedType?)` for programmatic
checks. A draft can be incomplete. Check `error` before using its `value`.
An error carries a code and a JSON pointer to the failing node.

To enable the draft inside the reaction dialog, import the stylesheets above
and register the optional component on the host Vue application.

```ts
import { ReactionExpressionKey } from '@formivue-design/formivue-setters'
import { ReactionExpressionDraft } from '@formivue-design/formivue-setters/expressions'

app.provide(ReactionExpressionKey, ReactionExpressionDraft)
```

In **Property Reactions**, select a scalar property and expand **Visual draft**.
Named dependencies become variables. Copy the JSON before closing the dialog.
The draft does not generate JavaScript or change the submitted reaction.

## Reaction structure adapter

Use the optional `reaction-structure` entry for a single local reaction draft.
It works without mounting Vue. The document contains data only and has no
executable `x-reactions` behavior. Keep the draft in the designer.

```ts
import {
  actionSeed,
  createReactionSession,
  item,
  reactionSources,
} from '@formivue-design/formivue-setters/reaction-structure'

const context = {
  sources: [{ scope: 'field', path: 'amount', type: 'number' }],
  locale: 'en',
} as const
const session = createReactionSession(
  {
    dependencies: [
      {
        name: 'cost',
        source: { kind: 'ref', scope: 'field', path: 'amount' },
      },
    ],
    when: {
      kind: 'binary',
      op: 'gte',
      left: { kind: 'ref', scope: 'dependency', path: 'cost' },
      right: { kind: 'literal', value: 500 },
    },
    fulfill: [],
    otherwise: [],
  },
  context,
)
const branch = session.root.children.find(
  (node) => node.details?.branch === 'fulfill',
)!
session.dispatch({
  type: 'add',
  id: branch.id,
  slot: item(0),
  node: actionSeed({
    property: 'required',
    value: { kind: 'literal', value: true },
  }),
})
const variables = reactionSources(session.document.dependencies, context)
```

Pass `session.root` and `session.dispatch` to `StructureTree` and refresh the root
after each accepted command. Use `session.draft` for current editable values
and `session.valid` to gate publication. For a snapshot, use
`projectStructure(reactionAdapter, document, context)`. The low-level
`reactionSessionAdapter` is available for hosts using `createStructureSession`
directly. The factory shown above also validates on open, discard and replacement.

| Node         | Allowed changes                                                                    |
| ------------ | ---------------------------------------------------------------------------------- |
| Reaction     | Add a condition, then an optional alternative branch.                              |
| Dependencies | Add a named source. Edit, reorder, duplicate or remove entries within this list.   |
| Condition    | Edit the boolean expression. Remove it once the alternative branch is absent.      |
| Branch       | Add actions. Only the alternative branch is removable.                             |
| Action       | Change the property, reorder, duplicate, remove or move between existing branches. |
| Action value | Edit its expression with the expected type in `details.expectedType`.              |

Use `dependencySeed`, `conditionSeed`, `branchSeed` and `actionSeed` to construct
new rows. Fixed seeds include their `slot`. Ordered rows use `item(index)`.
Moves retain all subtree IDs. Copies receive fresh IDs. IDs never enter the
document. `{ readOnly: true }` limits the tree to inspection and expansion.

The host authorizes each source and property pair. The default property is
`value`. Other properties require a matching source with that `property` and
are exposed through local aliases. Supply `context.valueType` for assignments
to `value` and `initialValue`. Use `reactionSources` with the current dependency
rows to populate the expression editor. Call `session.refresh()` after the host
changes the catalog.

Invalid destinations and malformed node shapes are rejected atomically.
Duplicate aliases, unavailable sources and type errors produce node diagnostics
while retaining the previous document. An initial document with stale references
opens as an invalid draft. Repair it before using the document. An explicit
`replace` requires a valid replacement.

## Integration

For the reaction picker, import `@formivue-design/structure-editor/variables.css`
in the host application. The structure editor stylesheet already includes it.
The picker loads when a dependency row is mounted.

- **ReactionsSetter** — the "Configure" dialog of the `x-reactions` panel:
  dependencies (ArrayTable with a searchable variable picker), state patches per property
  (`$self.<prop> = (expression)`, Monaco `javascript.expression`),
  free-form code (`fulfill.run`, Monaco `typescript`). Internal reference:
  **[`docs/reactions.md`](https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/docs/reactions.md)** (EN) — protocol,
  expression scope, examples adapted to the Vue/reka-ui stack.
- **DataSourceSetter** — data source tree (label/value).
- **ValidatorSetter** — validation rules.

The material schemas
([`@formivue-design/formivue-vue`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-vue)) reference these setters
**by name**; the `SettingsForm` resolves them via its `components` prop.


## Multilingual options

For multilingual forms, SettingsForm supplies `translationOptions` to
DataSourceSetter. Standalone callers can pass a function returning
`{ i18n: ui.i18n }`. Apply the matrix, then confirm the options dialog to
publish the updated tree. Canceling the options dialog discards all edits.
The custom key editor reserves `x-i18n` for option translations.

In the visual reaction editor, choose **Action only** or **Automatic and by action** to expose a local reaction to buttons. Each named entry has a field-local ID. Reordering preserves it and duplication creates a new ID. Update any referring buttons when renaming an entry.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/formivue-setters) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/formivue-setters) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
