# Component reactions — internal reference (Vue designer)

The examples use the Vue designer and the `@formivue/vue` bindings.
JavaScript reactions belong in trusted schemas. Restricted document
imports reject executable metadata, including `x-reactions`. See the
[document import policy](../../formivue-transformer/README.md#separate-ui-schema-and-data-documents)
and the implementation links in [References](#references).

## Where reactions are configured

Every field material of [`@formivue-design/formivue-vue`](../../formivue-vue)
exposes an `x-reactions` entry in its property panel
(`createFieldSchema` / `createVoidFieldSchema`,
`design/formivue-vue/src/components/Field/shared.ts`). The property is
edited through the **ReactionsSetter** dialog of this package
("Configure" button), which is referenced **by name** in the schemas and
resolved through the components registry of
[`@formivue-design/vue-settings-form`](../../vue-settings-form) — the schemas
stay framework-agnostic (documented era deviation 4.4).

With `ReactionEditorKey` provided, **Visual editor** opens the separate
[visual editor](../README.md#visual-reaction-editor).
It saves the [declarative document](#visual-reaction-sequences) on the field.
The remainder of this section describes **Code reactions**, which edit the
trusted JavaScript property independently.

In **Associated Fields**, open the source button to search by path, title,
type, property or alias. Arrow keys move through the results, Enter selects and
Escape cancels. Set the state property and alias in the same row. The picker
uses those settings when displaying the type and alias of each candidate.
A missing or ambiguous path remains visible until the author replaces it.
For example, from `rows.1.left.total`, the path `..right.price` resolves to
`rows.1.right.price`. Earlier selectors could drop the intermediate group name.

The dialog has three panels:

| Panel                  | Editor                                           | Produces                                   |
| ---------------------- | ------------------------------------------------ | ------------------------------------------ |
| **Associated Fields**  | `ArrayTable` of dependencies                     | `dependencies` rows (see below)            |
| **Property Reactions** | `$self.<prop> = (expression)` — Monaco, per prop | `fulfill.state` as `{{expression}}` values |
| **Action Reactions**   | free code block — Monaco, TypeScript             | `fulfill.run` (function body)              |

The resulting object is stored on the tree node props, serialized with
the schema, and applied at render time by the `@formivue/json-schema`
transformer (`manager/json-schema/src/transformer.ts`) through the
`@formivue/vue` `SchemaField` — both in the designer preview and in
consuming applications.

## Visual reaction sequences

The designer stores `{ version: 1, entries }` in `x-declarative-reactions`.
The [schema runtime](../../../manager/json-schema/README.md#declarative-reactions)
validates it and registers the triggers when it creates the field. Closing
the editor discards any changes since the last save.

The optional `reaction-structure` entry exports `ReactionEntry`,
`reactionEffects`, `reactionTriggers` and `planReactionEvent`. An entry
contains a `reaction` document and optional `target`, `effects` or `request` fields.
The order of entries is the execution order within an event. The event
belongs to the field holding the list. Its scalar value is available under
`{ kind: 'ref', scope: 'self', path: 'value' }` in the designer.

| Target        | Omitted effects       | Empty effects         | Nonempty effects |
| ------------- | --------------------- | --------------------- | ---------------- |
| Current field | Observe dependencies  | Disabled              | Selected events  |
| Other field   | Init and value change | Init and value change | Selected events  |

The host explicitly allows writable paths in `context.targets`. Only unique
field and row references qualify. The target type determines the expected
type for `value` and `initialValue`. Keep the omitted and empty forms distinct
when copying drafts, since changing the target changes their meaning.

Use `planReactionEvent(entries, event, context, read)` with a snapshot reader
`read(reference, property)`. The planner validates all entries before reading
conditions. For each match, it resolves local aliases and returns the original
index, target, selected branch and ordered action expressions. A missing
condition selects `fulfill`. A false condition without `otherwise` contributes
no actions. The special event `observe` selects observation-based entries.
Planning neither subscribes to changes nor applies actions to the form.

## Synchronized JSON editing

The sequence editor accepts the entire versioned value. The standalone
reaction editor accepts the inner `reaction` object. The expression inspector
accepts one typed expression, such as the value of the title action below.

```json
{
  "version": 1,
  "entries": [
    {
      "reaction": {
        "dependencies": [],
        "fulfill": [
          {
            "property": "title",
            "value": { "kind": "literal", "value": "Note" }
          }
        ]
      }
    }
  ]
}
```

The shared JSON reader rejects duplicate keys, comments, trailing commas
and numbers that would lose precision. The designer also checks catalog
availability, target types and connector eligibility before applying any
entry. A syntax error reports its line and column. The last accepted text
is local to the transaction. Saving persists the structured document only.

When integrating `ExpressionBuilder` separately, listen for `source-invalid`
to suspend parent confirmation while the text needs correction. The component
emits `update:modelValue` for accepted expressions. Use a separate editor
instance for each selected node. The optional `loadMonaco` prop follows the
`LoadMonaco` contract from `@formivue-design/structure-editor/vue`.

The visual editor leaves `x-reactions` untouched. Opening, formatting or
restoring the JSON does not evaluate JavaScript. External documents still
go through the restricted import policy.

## The reaction object

What the dialog produces — and what the protocol understands:

```ts
interface Reaction {
  dependencies?: Array<{
    source: string // field path, relative or absolute
    property?: string // field state property to read (default: 'value')
    name?: string // variable name exposed as $deps.<name>
    type?: string // informational — drives the $deps typings in Monaco
  }>
  fulfill?: {
    state?: Record<string, string> // '{{expression}}' state patches
    run?: string // JS statements, executed as a function body
  }
}
```

Notes on each part:

- **`dependencies`** — the dialog writes an array of `{ source, property,
name }` rows. Hand-written schemas may also use plain path strings
  (`'otherField'`) or paths with an explicit property
  (`'otherField#value'` — `#` separates the field path from the state
  property), or an alias record (`{ VariableName: 'otherField' }`).
- **`$deps`** — the dependency values, as an array (positional) or a
  named map when aliases/`name`s are used (`$deps.VariableName`).
  `$dependencies` is an alias.
- **`fulfill.state`** — each value is a double-curly expression string,
  compiled against the scope and patched onto the field state. The
  property list offered by the dialog: `visible`, `hidden`, `display`,
  `pattern`, `title`, `description`, `value`, `initialValue`,
  `required`, `dataSource`, `componentProps`, `decoratorProps`.
- **`fulfill.run`** — arbitrary statements, compiled as a function body
  with the same scope (async patterns allowed).

Passive and active modes (protocol level, for hand-written schemas):

- **Without `target`** (designer output): the reaction runs reactively on
  the owner field — dependencies re-run it whenever the watched state
  changes.
- **With `target`** (plus optional `when` / `otherwise` / `effects`):
  active mode — the reaction patches _another_ field, on lifecycle
  effects. Default effects: `['onFieldInit', 'onFieldValueChange']`;
  available: `onFieldInit`, `onFieldMount`, `onFieldUnmount`,
  `onFieldValueChange`, `onFieldInputValueChange`,
  `onFieldInitialValueChange`, `onFieldValidateStart`,
  `onFieldValidateEnd`, `onFieldValidateFailed`, `onFieldValidateSuccess`.
  In active mode the target's state is exposed as `$target`.
- A reaction may also be a plain function `(field) => void` or a scope
  expression referencing one (`'{{myReaction}}'`).

## Built-in expression scope

Available in every `{{expression}}` and in `fulfill.run`
(`getBaseScope`, `manager/json-schema/src/transformer.ts`):

| Variable                                   | Description                                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| `$self`                                    | The current field model (`Field`).                                          |
| `$form`                                    | The current form model.                                                     |
| `$values`                                  | The top-level form values.                                                  |
| `$deps` / `$dependencies`                  | The reaction dependency values (see above).                                 |
| `$observable(target, deps?)`               | Creates a persistent observable state object (memoized).                    |
| `$memo(callback, deps?)`                   | Creates persistent computed data (memoized).                                |
| `$effect(callback, deps?)`                 | Runs side-effect logic, re-run when deps change (returns optional cleanup). |
| `$props(props)`                            | Sets component props on the current field (`field.setComponentProps`).      |
| `$target`                                  | The target field state — active mode only.                                  |
| `$record`, `$records`, `$lookup`, `$index` | Array-field scope (row record, rows, parent lookup, row index).             |

## Vue stack specifics (reka-ui)

- **Form-friendly contract** — every control primitive of
  `@formivue-design/vue-ui` (Input, Select, NumberPicker, Checkbox, Radio,
  Slider, Cascader, …) follows `value` + `onChange(value)`. A reaction can
  handle user input with `$props({ onChange(value) { ... } })`.
- **Select** — the binding maps `field.dataSource` to the `options` prop.
  Set `multiple: true` to select multiple options. For dynamic options, update
  `$self.loading` and `$self.dataSource`. For cascading reloads, capture
  `onChange` into an `$observable` state.
- **Decorators** — use `labelWidth`, `layout`, `labelAlign` and `size`
  to configure form layout. Set `labelWidth` in a `decoratorProps` reaction
  to change a field's label width.
- **Registration by name** — components referenced by schemas are
  resolved through the `createSchemaField` component registry. The designer
  supplies a locale-aware preview registry. Standalone forms can use
  `Materials` from `@formivue-design/formivue-runtime`.
- **Monaco typings** — the form opens immediately while
  `initDeclaration` loads the Formivue types for autocompletion.
  The playground serves Monaco and those declarations from its own build.
  The editors provide `$self`, `$form`, `$values`, `$observable`,
  `$memo`, `$effect`, `$props` and the per-row `$deps` map.

## Examples

These mirror the help pane shown next to the Monaco editors
(`src/components/ReactionsSetter/helpers.ts`).

### Boolean state (`visible`, `hidden`, `required`…)

```js
false
$deps.VariableName === 'TARGET_VALUE'
$deps.VariableName !== 'TARGET_VALUE'
$deps.VariableName1 && $deps.VariableName2
$deps.VariableName > 100
!$deps.VariableName
```

### Display / pattern

```js
'none'
$deps.VariableName === 'TARGET_VALUE' ? 'visible' : 'none'
$deps.VariableName > 100 ? 'visible' : 'hidden'
$deps.VariableName === 'TARGET_VALUE' ? 'editable' : 'disabled'
```

### dataSource (options of a Select…)

```js
;[
  { label: 'item1', value: '1' },
  { label: 'item2', value: '2' },
  ...$deps.VariableName,
]
```

### componentProps / decoratorProps

```js
// componentProps — placeholder exists on every control primitive
{
  placeholder: $deps.VariableName
}

// decoratorProps — set the field's label width
{
  labelWidth: 120
}
{
  labelWidth: $deps.VariableName
}
```

### Action reactions (`fulfill.run`)

```js
// Example 1 — async Select: load options once on mount
$effect(() => {
  $self.loading = true
  fetch('/api/options')
    .then((response) => response.json())
    .then(
      ({ data }) => {
        $self.loading = false
        $self.dataSource = data
      },
      () => {
        $self.loading = false
      },
    )
}, [])

// Example 2 — cascading Select: options follow the selection.
// Vue contract: the component receives events as props (onChange).
const state = $observable({ selected: '' })

$props({
  onChange(selected) {
    state.selected = selected
  },
})

$effect(() => {
  if (!state.selected) return
  $self.loading = true
  fetch(`/api/options?parent=${state.selected}`)
    .then((response) => response.json())
    .then(
      ({ data }) => {
        $self.loading = false
        $self.dataSource = data
      },
      () => {
        $self.loading = false
      },
    )
}, [state.selected])

// Example 3 — same, filtered by the reaction dependencies ($deps)
const state = $observable({ selected: '' })

$props({
  onChange(selected) {
    state.selected = selected
  },
})

$effect(() => {
  $self.loading = true
  fetch(`/api/options?parent=${state.selected}&other=${$deps.VariableName}`)
    .then((response) => response.json())
    .then(
      ({ data }) => {
        $self.loading = false
        $self.dataSource = data
      },
      () => {
        $self.loading = false
      },
    )
}, [state.selected, $deps.VariableName])
```

## References

- `@formivue/vue` JSON Schema guide (internal):
  [`manager/vue/docs/guide/json-schema.md`](../../../manager/vue/docs/guide/json-schema.md)
- Reaction protocol implementation (internal):
  `manager/json-schema/src/transformer.ts`
- ReactionsSetter source (internal):
  `src/components/ReactionsSetter/`
- Materials exposing `x-reactions` (internal):
  [`design/formivue-vue`](../../formivue-vue)
