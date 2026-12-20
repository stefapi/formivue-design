# @formivue-design/structure-editor

Project a typed document into a tree for inspection, navigation and contextual
actions. The default entry uses `jsonc-parser` for JSON token checks and works
without Vue. The optional Vue components use Vue 3.5 or later within Vue 3. Domain adapters live in
`@formivue-design/data-schema-editor` and `@formivue-design/connector-builder`.

## Installation

```sh
npm install @formivue-design/structure-editor
```

The schema and connector examples use adapters from separate packages. Install only the adapters you use. The headless API accepts your own adapter without Vue.

```sh
npm install @formivue-design/data-schema-editor @formivue-design/connector-builder vue@^3.5.0
```

## Dependencies

- **Optional peer** — `vue@^3.5.0` for the `/vue` and `/variables` components.
- **Installed by npm** — `jsonc-parser`.

## Usage

The following example uses the JSON Schema adapter. A linked field cannot be renamed through this projection.

```ts
import {
  projectStructure,
  hasCapability,
} from '@formivue-design/structure-editor'
import { dataSchemaAdapter } from '@formivue-design/data-schema-editor'

const root = projectStructure(
  dataSchemaAdapter,
  { type: 'object', properties: { title: { type: 'string' } } },
  { linked: new Set(['/properties/title']) },
)
const title = root.children[0]
if (title) console.log(hasCapability(title, 'rename')) // false
```

Pass `undefined` as the context for `jsonValueAdapter`, `connectorBodyAdapter`
and `formDataAdapter`. The fourth argument accepts `readOnly` to suppress edits
throughout the tree and `identify(path)` to supply unique session IDs. Default
IDs identify paths within a snapshot and can change after a move or rename.

Implement `StructureAdapter.describe` to supply descriptors for another document.
Use a named property, indexed item or fixed slot for each child. Keep the original
document for validation and persistence. The projection omits domain values and
cannot reconstruct the document. Capabilities describe available actions on the
source node. Use a session adapter for editing.

## Editing sessions

```ts
import { createStructureSession } from '@formivue-design/structure-editor'
import { formDataSessionAdapter } from '@formivue-design/connector-builder'

const session = createStructureSession(
  formDataSessionAdapter,
  { kind: 'multipart', parts: [] },
  undefined,
)
const result = session.dispatch({
  type: 'add',
  id: session.root.id,
  slot: { kind: 'item', collection: 'parts', index: 0 },
  node: { value: { kind: 'field', name: 'email', path: 'contact.email' } },
})
if (result.status === 'valid') console.log(session.document)
```

Open a valid document with plain structured-cloneable values. Pass
`{ readOnly: true }` as the fourth argument to disable commands. Read
`root` for the projected tree, `draft` for ordered editable values and
`document` for the last accepted document. These getters return snapshots.
Check `session.valid` before submitting. A `draft` result keeps incomplete
input and node diagnostics. A `rejected` result leaves both snapshots intact.
Call `discard()` to restore the most recent valid tree. Call `refresh()` after
changing the adapter context to revalidate the current draft with its original
IDs. The validation hook receives a `refresh` command for this check.

Use IDs for selection. They survive edits, renames, moves and reordering
within the session. Duplicate branches receive fresh IDs. A type change
replaces descendants and keeps the selected row ID. Positions are zero-based
and refer to the final order after removal. IDs stay outside exported data.

Implement `StructureSessionAdapter` to open a document as ordered seeds,
describe each node in context and validate the candidate against domain rules.
Treat hook arguments as read-only. Validate destination slots, names, scopes
and document limits before returning a valid document. Preserve unedited
domain metadata during serialization. Duplicate property names block publication
even if the adapter would otherwise accept them.

### Controlled documents

Use `session.replace(document)` to accept a new source of truth from a host
editor. This replaces any pending draft and preserves IDs at matching slots.
Indexed slots match by position, so use move commands for row reordering.
Adapters that derive extra metadata from a validated document can set
`reopenOnCommit` to rebuild their projection after an accepted change.
The validation hook receives `sourcePath` and `sourceSlot` from the state
before the command, including for removals and renames.

## Vue tree

Install Vue 3.5 and import the component and CSS separately. The tree accepts a
projected root or a session snapshot. Refresh the snapshot after each command.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { StructureTree } from '@formivue-design/structure-editor/vue'
import '@formivue-design/structure-editor/styles.css'
import { projectStructure } from '@formivue-design/structure-editor'
import { jsonValueAdapter } from '@formivue-design/data-schema-editor'

const root = projectStructure(
  jsonValueAdapter,
  { customer: { city: 'Paris' }, items: [] },
  undefined,
  { readOnly: true },
)
const selectedId = ref(root.id)
</script>

<template>
  <StructureTree
    v-model:selected-id="selectedId"
    :root="root"
    label="Order"
    locale="en"
    read-only
  />
</template>
```

The `select` event carries the selected node. Set `:searchable="false"` to hide the filter. Without a dispatch callback, the tree only navigates the
projection. The `readOnly` prop announces the mode. Enforce it in the projection
or session as well. Locales include English, French and Spanish. Set
`--fv-structure-accent` and `--fv-structure-height` on a parent to customize
the selection accent and maximum tree height.

Search matches names, labels, types and dotted paths regardless of case and
accents. Press Enter or Down in the search field to reach the first match.
Escape clears the filter. Use Up and Down for visible rows, Left and Right for
branches, Home and End for the first and last rows, and Enter or Space to select.
Typing a prefix jumps to a visible row. Selection follows stable IDs across
moves and falls back to the nearest surviving ancestor on deletion.

## Context menus and moving rows

Provide a synchronous `dispatch` callback to enable editing. The tree emits
`command(command, result)` after dispatch. Refresh the root immediately on both
valid and draft changes so the tree can reveal and focus the affected ID.
Keep the session outside deep Vue reactivity.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { createStructureSession } from '@formivue-design/structure-editor'
import { StructureTree } from '@formivue-design/structure-editor/vue'
import '@formivue-design/structure-editor/styles.css'
import { formDataSessionAdapter } from '@formivue-design/connector-builder'

const session = createStructureSession(
  formDataSessionAdapter,
  {
    kind: 'multipart',
    parts: [
      { kind: 'field', name: 'email', path: 'contact.email' },
      { kind: 'file', name: 'attachment', path: 'documents' },
    ],
  },
  undefined,
)
const root = shallowRef(session.root)
</script>

<template>
  <StructureTree
    :root="root"
    :dispatch="session.dispatch"
    @command="root = session.root"
  />
</template>
```

| Input                                         | Action                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Right click, ⋯, Shift+F10 or Context Menu key | Show actions available on the row                                                                                  |
| Up / Down, Home / End, Escape in the menu     | Navigate or dismiss the menu                                                                                       |
| Ctrl+D or Cmd+D                               | Duplicate after the row                                                                                            |
| Alt+Up / Down                                 | Reorder siblings                                                                                                   |
| Alt+Right / Left                              | Move inside the previous sibling or after the parent                                                               |
| Move to…                                      | Navigate to a destination and press Enter to choose before, after or inside. Escape cancels destination selection. |

Drop on the top or bottom edge of a row to insert before or after it.
Drop in the center of a compatible container to append. The source must belong
to the same tree. Positions use the full sibling list even during a search.
Named copies get the first available suffix starting at `_2`. Indexed parts
preserve their names. The form data adapter supports copying, reordering and
removal in its flat list. Cross-branch moves require a source with `move`
and a destination with `add`. Containers can declare `dropSlot` with the
destination kind and collection to opt into conversion between named properties
and indexed items. The session adapter makes the final decision.

## Contextual properties and diagnostics

Pass `properties` to show the selected node's name, kind and escaped JSON
Pointer. A `#properties` slot enables this panel automatically. Its typed
`StructurePropertyContext` supplies the current node, `readOnly`, a
`can(action)` capability check and a `field(name)` attribute helper. The host
owns the domain controls and their values. Use the draft row ID to find
editable data, including incomplete values that the document does not contain.

For the multipart session above, the following control edits the part name.

```vue
<script setup lang="ts">
import { shallowRef, ref } from 'vue'
import { createStructureSession } from '@formivue-design/structure-editor'
import {
  StructureTree,
  type StructureTreeHandle,
} from '@formivue-design/structure-editor/vue'
import { formDataSessionAdapter } from '@formivue-design/connector-builder'
import '@formivue-design/structure-editor/styles.css'

const tree = ref<StructureTreeHandle>()
const session = createStructureSession(
  formDataSessionAdapter,
  {
    kind: 'multipart',
    parts: [{ kind: 'file', name: 'invoice', path: 'docs' }],
  },
  undefined,
)
const root = shallowRef(session.root)
function rename(id: string, event: Event) {
  const part = session.draft.children.find((row) => row.id === id)?.value
  if (!part || typeof part === 'string') return
  const name = (event.target as HTMLInputElement).value
  session.dispatch({ type: 'edit', id, value: { ...part, name } })
  root.value = session.root
}
</script>

<template>
  <StructureTree
    ref="tree"
    :root="root"
    :dispatch="session.dispatch"
    @command="root = session.root"
  >
    <template #properties="{ node, can, field }">
      <label v-if="node.slot.kind === 'item'">
        Part name
        <input
          v-bind="field('name')"
          :value="node.label"
          :disabled="!can('edit')"
          @input="rename(node.id, $event)"
        />
      </label>
    </template>
  </StructureTree>
</template>
```

Set `diagnostic.field` to the local control name. Bind `field(name)` to the
focusable element to connect it to all its messages with `aria-describedby`.
Only errors mark it invalid. The summary includes collapsed and filtered rows.
Call `tree.value?.focusFirstError()` after the latest projection renders to
reveal the first error in tree order. It returns false when no error exists.
A missing or disabled target falls back to the row. The tree displays domain
messages as supplied. Localize them in the adapter or host.

## JSON source

Set `navigationLocked` on `StructureTree` while an inspector has an invalid
text draft. This keeps the current node selected and the inspector available
for correction. Clear the flag when the draft is corrected or discarded.

Use one `createStructureSource` per document. Only apply a successful read
to the tree. Preserve the editable text separately so a syntax error cannot
replace the accepted document. Supply a custom printer and parser for
domain-specific syntax.

```ts
import {
  createStructureSource,
  parseStructureJson,
} from '@formivue-design/structure-editor'

const sync = createStructureSource<unknown>()
const initial = sync.write({ total: 0 })
const result = sync.read('{"total":', parseStructureJson)
if (!result.ok) console.log(sync.last === initial) // true
```

`parseStructureJson` rejects comments, trailing commas, duplicate keys and
numbers that would lose precision. Options include `locale`, `maxDepth`,
`maxNodes`, and hooks for property names and literal values. Validate the
document shape in the reader before returning it.

Import `StructureSource` from `@formivue-design/structure-editor/vue` and
the package stylesheet. Pass `source`, `label` and `onEdit`. Use `error` for a
domain diagnostic and `restore` for the last accepted text. The component
offers formatting and shows a restore action for invalid edits. Supply
`onFormat` when the domain has its own printer and validation. Use
`useSourceEditor` to extend the toolbar, read a selection and replace a
text range in either editor.

The textarea is available immediately. With a `loadMonaco` callback,
the Monaco button requests the editor API on demand. The host supplies
the assets and worker configuration. The package imports no Monaco code.

## Variable picker

Use `createVariableCatalog` from the default entry for headless lookups.
The Vue entry below also exports the catalog and its types.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  VariablePicker,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import '@formivue-design/structure-editor/variables.css'

const sources: VariableSource[] = [
  { scope: 'field', path: 'total', label: 'Order total', type: 'number' },
  { scope: 'row', path: 'total', label: 'Line total', type: 'number' },
]
const current = ref<VariableSource>()
</script>

<template>
  <VariablePicker
    label="Amount"
    :sources="sources"
    :current="current"
    @select="current = $event"
  />
</template>
```

Supply only authorized metadata. Each pair of `scope` and `path` must identify
one source. Supported scopes are `field`, `row`, `self`, `dependency`, `context`
and `steps`. An empty row path denotes the whole row. The optional `property`,
`alias`, `label` and `type` describe the source and participate in search.
Use the host's property control to change the selected state property.
The component emits the selected source. It never evaluates expressions.

Rebuild the catalog when the allowed sources change. `resolve(current)` returns
`unset`, `missing`, `ambiguous` or `available` independently of the current data.
`search(text)` matches all terms, ignoring accents and case. `typeOf` provides
the type lookup for `compileExpression` from `@formivue/shared/expressions`.
It returns `undefined` for missing or ambiguous references and `unknown` for
available sources without a scalar type. Convert domain-specific paths such as
`.price` or `rows.*.price` to expression references in the host adapter.
Keep authorization checks in the runtime as well.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/structure-editor) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/structure-editor) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
