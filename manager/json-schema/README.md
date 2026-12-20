# @formivue/json-schema

Translate Formivue schemas into field properties, reactions and component bindings. The package also provides validation tools for JSON Schema data documents.

## Installation

```sh
npm install @formivue/json-schema
```

## Dependencies

- **Formivue dependencies** (installed by npm) — `@formivue/actions`, `@formivue/core`, `@formivue/reactive`, `@formivue/shared`.
- **Third-party dependencies** (installed by npm) — `ajv`, `ajv-formats`, `json-schema-library`.

## Usage

- **`Schema`** — observable JSON schema model: parses the JSON into a tree
  of sub-schemas, resolves the formivue extensions (`x-component`,
  `x-component-props`, `x-reactions`, `x-data`, `x-visible`…) and the
  `JSONSchema` fragments (`$ref`, `$defs`, `definitions`).
- **Reactions** — `SchemaReaction`: declarative protocol for dependencies
  between fields (`$deps`, `target`, `fulfill.state`/`fulfill.run`) — the
  engine behind the linked/reactions of schema-driven forms.
- **`ISchema`** — complete typing of formivue schemas.
- **Data documents** — `compileDataValidator` validates Draft 2020-12 data
  and reports issues by JSON Pointer. `createDataDocument` connects a schema
  to form values and applies revisions, snapshots and JSON Patch updates.

## Example

Describe a text field in a schema. The renderer must register components for the names in `x-component` and `x-decorator`.

```ts
import { Schema } from '@formivue/json-schema'

const schema = new Schema({
  type: 'object',
  properties: {
    username: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  },
})
```

Keep executable reactions and expressions in trusted schemas. For imported
UI documents, use the restricted entry points in the transformer
([`@formivue-design/formivue-transformer`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-transformer))
before rendering with [`@formivue/vue`](https://github.com/stefapi/formivue-design/tree/main/manager/vue). See the
[JSON Schema guide](https://github.com/stefapi/formivue-design/blob/main/manager/vue/docs/guide/json-schema.md) for rendering and
document imports.

## Document translations

A schema or subschema can carry an optional `x-i18n` object keyed by locale.
Only literal `title` and `description` strings are allowed. A `oneOf` entry
can translate its title while its `const` stays unchanged. `compileDataValidator`
checks these annotations at schema locations, including registered resources.
Defaults, examples and instance values are not scanned for translations.

```ts
import {
  createDocumentI18n,
  readDocumentTranslations,
} from '@formivue/json-schema'

const labels = readDocumentTranslations({
  en: { title: 'Customer' },
  es: { title: 'Cliente' },
})
const language = createDocumentI18n(
  { defaultLocale: 'fr', locales: ['fr', 'en', 'es'] },
  'en-GB',
)
language.resolve('Client', labels.title) // Customer
```

Use `availableLocales` for the canonical tags declared by the document, in
their original order. The resolver's `locales` contains only the lookup chain
for the current language.

The optional settings come from `ui.i18n`. The requested locale defaults to
`defaultLocale`. Resolution tries the requested tag and its parents, then
`fallbackLocale` (by default `defaultLocale`) and its parents. Only tags listed
in `locales` participate when settings are present. At each tag, the first
provided layer with a string wins, including an empty string. The original
text is the final fallback. Without settings or a request it is used directly.
Invalid settings and translations throw `DocumentValidationError` with code
`invalid_document_i18n` and a JSON Pointer. None of these helpers change the
input documents or global language settings.

## Declarative reactions

Place a versioned document on the field that owns the triggers. This example
makes a note mandatory when the amount reaches 100.

```ts
import type { ISchema } from '@formivue/json-schema'

const note: ISchema = {
  type: 'string',
  'x-component': 'Input',
  'x-declarative-reactions': {
    version: 1,
    entries: [
      {
        reaction: {
          dependencies: [],
          when: {
            kind: 'binary',
            op: 'gte',
            left: { kind: 'ref', scope: 'field', path: 'amount' },
            right: { kind: 'literal', value: 100 },
          },
          fulfill: [
            { property: 'required', value: { kind: 'literal', value: true } },
          ],
          otherwise: [
            { property: 'required', value: { kind: 'literal', value: false } },
          ],
        },
      },
    ],
  },
}
```

Omit `effects` to observe reads on the current field. An empty array disables
this observation. For a separate `target` reference, both forms use
`onFieldInit` and `onFieldValueChange`. A nonempty array selects explicit
events from `reactionEffects`. Matching entries run in list order.
Use field or current-row paths for targets. Reads also support `self.value`
and local dependency aliases. An unavailable or incompatible input skips
the entire write until the next trigger. Field disposal removes the effects.

`compileDeclarativeReactions(value)` checks the version, shapes, references,
operators, property allowlists and both branches before installing effects.
Each list of entries, dependencies or actions accepts up to 64 items.
Each field document accepts up to 16,384 visited values, 80 levels and
16,384 characters per string. Expression limits apply independently.
The compiler validates structure and allowed operations. The designer
checks field availability and target types against its field catalog.
Applications still control access to form data and validate submissions.

The JavaScript property `x-reactions` remains a separate trusted feature.
Always use the transformer’s restricted import for external documents.
Creating a `Schema` directly assumes the caller has already checked its source.

### Renaming references

`relocateReactions(document, owner, locations, fallback?)` takes before and
after locations for the owning field and the field catalog. Each location
provides a data path and a component address, with `null` for repeated items.
The optional `{ from, to }` mapping covers data without a mounted field.
The function returns a validated replacement or `undefined` for no change.
It checks that each mapped reference resolves back to the same source.
Catch `DocumentValidationError` with code `ambiguous_reaction_path` and
discard the entire edit if a reference cannot be safely relocated.

Only version 1 documents with an ordered `entries` array are accepted.
No previous editor draft format is migrated. Dependency names, literal
values, connector IDs and `self`, `context` and `steps` references are stable.

### Nested rows and totals

A scalar `row` reference resolves from the field’s current array item.
Each leading `^.` moves up one array item, so `^.taxRate` can read an order
rate from a line. Row targets follow moved fields. Aggregate column paths
use data keys, excluding presentation containers, and each `.*.` traverses
one array. Only aggregate sources allow these markers. Unmounted rows count.

For a subtotal, assign this expression to a `value` action on the order.

```json
{
  "kind": "round",
  "decimals": 2,
  "mode": "halfUp",
  "stage": "final",
  "value": {
    "kind": "aggregate",
    "op": "sum",
    "source": { "kind": "ref", "scope": "row", "path": "lines.*.amount" }
  }
}
```

For a grand total use scope `field` and path `orders.*.lines.*.amount`.
Each projection visits at most 10,000 rows across its nested arrays.
The expression’s evaluation budget also applies to cells read.

## Read-only context and workflow results

Publish the exact scalar paths a form may read. For example, after a review
the host can replace the current projection in one batch.

```ts
import { setReactionContext } from '@formivue/json-schema'

setReactionContext(form, {
  '$context.locale': 'fr-FR',
  '$steps.review.status': 'approve',
  '$steps.quote.value.total': 125,
})
```

In a condition or action use `{ kind: 'ref', scope: 'steps', path: 'review.status' }`.
A dependency can alias this reference with property `value`. Context and
step references cannot be targets. Only exact published keys resolve, even
if the form contains a field called `$steps`. No implicit traversal of objects
occurs. Use the `empty` operator and a fallback branch to explicitly reset a
destination while a result is absent.

Replace the projection on every submission, decision and restore.
Omitted keys disappear. Call `setReactionContext(form)` to clear everything.
A connector reaction waits for all scoped inputs and cancels pending work
if they disappear. Keep secrets out of the projection. Validate permissions
and writes on the server, including when restoring saved data.

## Conditional remote sources

For example, attach the following property to a city field. Configure the
`cities` connector to read `country` and map its response to the city options.

```json
{
  "x-declarative-reactions": {
    "version": 1,
    "entries": [
      {
        "request": { "connector": "cities", "mode": "auto", "debounceMs": 300 },
        "reaction": {
          "dependencies": [],
          "when": {
            "kind": "not",
            "value": {
              "kind": "empty",
              "value": { "kind": "ref", "scope": "field", "path": "country" }
            }
          },
          "fulfill": []
        }
      }
    ]
  }
}
```

The host chooses trusted connectors and supplies the transport. Keep URLs,
body definitions and credentials out of the reaction. Register one session
per form. Registration alone never sends a request.

```ts
import { createReactionSources } from '@formivue/json-schema'
import { connectorReactionSource } from '@formivue/connectors'

const session = createReactionSources(
  form,
  [connectorReactionSource(approvedConnector, transport, resolveHeader)],
  (id, state) => showStatus(id, state?.status),
)
enableButton.onclick = () => session.run('cities')
cancelButton.onclick = () => session.cancel('cities')
// Call session.dispose() when replacing the session.
```

Use each connector once per field. Its output must point to the current
field. Omit explicit effects and targets. Local branch actions are optional
and run independently of request activation. In automatic mode, only GET
is allowed and a scalar output cannot also be its own input. After activation,
the session waits for the condition and for inputs to settle for the configured
delay (0–60,000 ms). For POST or a one-shot GET use `mode: 'manual'` and
`debounceMs: 0`. Invoke `run` for each submission.

The field reports loading during transport. A false condition or cancellation
restores the original options if still owned by the session. Scalar results
remain form values. Cancelling also stops automatic tracking until reactivated.
Aborting a POST cannot undo work already accepted by the server.

## Offline reaction replay

`simulateReactions` runs declarative documents against a disposable JSON
sample. Use a field data path such as `total` or `orders.*.lines.*.amount`.
Supply the document from the field's `x-declarative-reactions` property.

```ts
import { simulateReactions } from '@formivue/json-schema'

const report = simulateReactions(
  [{ path: 'total', document: totalReactions }],
  {
    values: { price: 25, quantity: 3, total: 0 },
    properties: { 'total#required': false },
    published: { '$steps.review.status': 'approve' },
    responses: { quote: 75 },
  },
  'observe',
  [{ id: 'tax rule', target: 'total', property: 'value', inputs: ['price'] }],
)
```

Choose `observe` or a field event from `reactionEffects`. The event applies
to all matching entries. Each trace records the resolved reads, branch,
before and after values, and any evaluation issue. Subsequent changes
trigger observed dependencies and value-change handlers. The result also
contains the final `values`, `properties` and `diagnostics`.

The optional fourth argument describes potential writers, including
business rules. The graph considers both branches, even if the sample
activates only one. A conflict indicates possible overlap. It does not
choose a winner or run the business rules. Replays stop at 16 visits per
entry or 1,024 traces. Use smaller samples for large tables.

For remote reactions, include connector metadata on the field as
`connectors: [{ id: 'quote', inputs: ['price'], output: { kind: 'value' } }]`.
Supply the mapped scalar or options under its ID in `responses`. A missing
fixture produces a diagnostic. Replay never uses HTTP or calls user scripts.


## Named reaction entries

Add `id: 'refresh'` and `mode: 'manual'` to a local entry in `x-declarative-reactions.entries` for explicit execution only. Choose `mode: 'mixed'` to keep automatic triggers too. IDs must be unique within the field. Remote request entries use connector actions separately.

Call `registerReactionActions(registry, form, allow)` to enable `reaction.run`. The optional authorization callback receives the source field path, reaction ID and action target. Results contain `branch` (`fulfill` or `otherwise`), `matched` and the number of properties applied. A missing destination fails the call without scheduling a future write. Disposing the source removes its callable entries.

## Package links

[npm](https://www.npmjs.com/package/@formivue/json-schema) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/json-schema) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
