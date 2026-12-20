# @formivue/rules

Run declarative conditions and actions on a Formivue form without Vue. The [Node example](https://github.com/stefapi/formivue-design/blob/main/manager/rules/demo.mjs) shows a complete session.

## Installation

```sh
npm install @formivue/rules
```

The example imports `@formivue/core` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue/core
```

## Dependencies

- **Optional peer** — `@formivue/actions@3.1.0` for registering form actions.
- **Installed by npm** — `@formivue/core`, `@formivue/reactive`, `@formivue/shared`, `decimal.js`.

## Usage

This leave request requires a substitute for absences of five days or more. Start the engine after creating the fields and stop it when the form closes.

```ts
import { createForm } from '@formivue/core'
import { createRuleEngine, validateRuleDocument } from '@formivue/rules'

const form = createForm()
form.createField({ name: 'days', value: 5 })
const substitute = form.createField({ name: 'substitute' })
const rules: unknown = {
  version: '1.0',
  rules: [
    {
      id: 'cover',
      name: 'Arrange cover',
      when: { field: 'days', operator: 'gte', value: 5 },
      then: [{ action: 'setRequired', target: 'substitute', value: true }],
      else: [{ action: 'setRequired', target: 'substitute', value: false }],
    },
  ],
}
validateRuleDocument(rules)
const engine = createRuleEngine({ form, rules })
engine.start()
console.log(substitute.required) // true
engine.stop()
```

## Optional evaluation traces

Pass `onTrace: (trace: RuleTrace) => void` to `createRuleEngine` to inspect
each evaluation pass. No history is kept by the engine. The optional
[rules inspector](https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/README.md) provides bounded history.

Each pass reports its trigger, pass number, any field initialization path
and the evaluated rules. A cascade is a subsequent pass caused by a change
during evaluation. Conditions keep their nesting depth and short-circuit
status. Reads include scalar inputs and aggregate results. Array and object
values are summarized. Each selected action records its target, calculated
value and outcome. Built-in actions also report the affected property before
and after execution. Earlier winners take precedence for the same target
and action. Missing fields are reported and can be evaluated when mounted.

The callback is synchronous. Keep it observational. Exceptions in the
callback are isolated from rule processing. Engine errors still use the
usual `onError` handling. Traces can include sensitive values. Enable
tracing only where those values can be inspected safely.

## Document version 1.0

```json
{
  "version": "1.0",
  "rules": [
    {
      "id": "company",
      "name": "Company registration",
      "priority": 10,
      "enabled": true,
      "when": {
        "all": [
          { "field": "customer", "operator": "eq", "value": "company" },
          { "field": "address.country", "operator": "eq", "value": "FR" }
        ]
      },
      "then": [{ "action": "setRequired", "target": "siret", "value": true }],
      "else": [{ "action": "setRequired", "target": "siret", "value": false }]
    }
  ]
}
```

- IDs must be unique. Conditions support nonempty `all` and `any` arrays
  and unary `not`, up to 32 levels. Paths use dot-separated data keys.
  Layout containers do not contribute a segment. Use a whole `*` segment only for the row scopes below.
- Use `eq` and `neq` for strict scalar equality, `gt`, `gte`, `lt`, `lte`
  for numbers, `contains` for text and `empty` with a null operand for
  missing values, nulls, empty strings or empty arrays.
- `setVisible` preserves hidden values. `setRequired` and `setReadOnly`
  take booleans. `setValue` assigns a literal, a formula result or an aggregate result to a scalar field.
- The engine snapshots the document, evaluates on start, field initialization,
  mount and form value changes, and skips absent targets. An omitted `else`
  leaves previous effects in place. Use explicit inverse actions for toggles.
- For each target and action name, the highest priority wins (default 0).
  Ties favor the first occurrence. Rules are enabled by default.
  Avoid writing the same property from a rule and a JavaScript reaction.
- `start()` is idempotent. `stop()` detaches the listener and preserves the
  current state. With `restoreStateOnStop: true`, stopping restores the prior
  visibility, read-only and required settings changed by built-in actions.
  Values and custom actions remain untouched. Form unmount stops the engine. Use `evaluate()` for one pass
  with cascading updates. After 64 synchronous passes the engine stops and
  throws or calls the supplied `onError` callback.

## Repeated rows

Use a row marker between the array path and the field name. This rule makes
the discount editable only for lines with at least ten units.

```json
{
  "id": "discount",
  "name": "Volume discount",
  "when": { "field": "lines.*.quantity", "operator": "gte", "value": 10 },
  "then": [
    { "action": "setReadOnly", "target": "lines.*.discount", "value": false }
  ],
  "else": [
    { "action": "setReadOnly", "target": "lines.*.discount", "value": true }
  ]
}
```

All actions in both branches must target the same row scope. Conditions may
read form fields, that row and its ancestors. For example, a rule targeting
`orders.*.lines.*.price` may read `currency`, `orders.*.status` and
`orders.*.lines.*.quantity`. Unrelated array scopes are rejected.
Priorities are resolved separately for each concrete target.

Use the core `ArrayField` methods for structural changes, including `insert`,
`move` and `remove`. They relocate existing fields with their rows. Numeric
paths such as `lines.0.price` refer to a fixed position. Use `lines.*.price`
to apply the rule to every row, including new ones.

## Aggregates

Use an aggregate in a condition or as an action value. For a running total
choose an unconditional rule and a separate output field.

```json
{
  "id": "total",
  "name": "Total",
  "when": { "always": true },
  "then": [
    {
      "action": "setValue",
      "target": "total",
      "value": { "aggregate": "sum", "field": "lines.*.amount" }
    }
  ]
}
```

- `count` counts all rows, including those missing the chosen column.
- `sum`, `average`, `min` and `max` use finite numbers only. With no numbers,
  the sum is zero and the other three results are null.
- `hasDuplicates` indicates whether a group contains repeated values.
  `isDuplicate` flags every row sharing a value in that group. Both ignore
  missing values, nulls, blank strings and non-scalars. Comparisons are
  case-sensitive and distinguish numbers from strings.

For example, use the following condition with a row action and an inverse
`else` action to clear the warning when the duplicate disappears.

```json
{
  "field": "lines.*.sku",
  "aggregate": "isDuplicate",
  "operator": "eq",
  "value": true
}
```

A form-level rule aggregates all matching rows. A rule targeting
`orders.*.total` aggregates `orders.*.lines.*.amount` within each order.
A rule targeting a line uses its siblings, including the current line.
Only a rule on the source row can use `isDuplicate`.

## Arithmetic formulas

Use a formula as the value of a `setValue` action or the right operand of
a numeric comparison. For example, calculate each line amount with this rule.

```json
{
  "id": "amount",
  "name": "Line amount",
  "when": { "always": true },
  "then": [
    {
      "action": "setValue",
      "target": "lines.*.amount",
      "value": {
        "formula": "multiply",
        "left": { "field": "lines.*.quantity" },
        "right": { "field": "lines.*.price" }
      }
    }
  ]
}
```

Choose `add`, `subtract`, `multiply` or `divide`. Each operand can be a finite
number, a field reference, a numeric aggregate or another formula. Nesting
determines calculation order and is limited to 16 operations along a branch.
For example, multiply the sum of all line amounts by a tax factor.

```json
{
  "formula": "multiply",
  "left": { "aggregate": "sum", "field": "lines.*.amount" },
  "right": { "formula": "add", "left": 1, "right": { "field": "taxRate" } }
}
```

Direct references use the current row, its ancestors or the form.
A formula cannot directly reference its own output. Avoid circular chains
between rules. By default, calculations use JavaScript numbers without implicit
rounding or string conversion. Missing or nonnumeric inputs, division by zero and
nonfinite results produce null. A comparison with an invalid formula is false.

## Decimal precision

Add `rounding` to any formula, or to a `sum`, `average`, `min` or `max`
expression in a condition, action or formula operand. Omit it to preserve
the default behavior. The following action value rounds a line amount to cents.

```json
{
  "formula": "multiply",
  "left": { "field": "lines.*.quantity" },
  "right": { "field": "lines.*.price" },
  "rounding": { "decimals": 2, "mode": "halfUp" }
}
```

The following condition compares the rounded average with a threshold.

```json
{
  "aggregate": "average",
  "field": "lines.*.price",
  "rounding": { "decimals": 2, "mode": "halfEven" },
  "operator": "gte",
  "value": 10
}
```

`decimals` is an integer from 0 to 15. The optional `mode` defaults to
`halfUp`. Examples below use two decimal places.

| Mode       | Rule                         | 1.005 | −1.005 |
| ---------- | ---------------------------- | ----- | ------ |
| `halfUp`   | Nearest, ties away from zero | 1.01  | −1.01  |
| `halfEven` | Nearest, ties to even        | 1.00  | −1.00  |
| `floor`    | Toward negative infinity     | 1.00  | −1.01  |
| `ceil`     | Toward positive infinity     | 1.01  | −1.00  |
| `trunc`    | Toward zero                  | 1.00  | −1.00  |

A rounded expression uses decimal arithmetic for its inputs and intermediate
operations. Each nested rounding setting applies before the enclosing operation.
An aggregate rounds after combining the rows. For example, two line amounts
of 1.005 summed first give 2.01. Rounding each line to cents with `halfUp`
before summing gives 2.02. In both cases, the result remains a JavaScript
number. The field controls display formatting, including trailing zeros.
Use the normal integer count and boolean duplicate checks without rounding.

## Extensions

Supply the same host-defined extensions to the editor and engine.
Only register trusted, synchronous, idempotent handlers. Keep the allowed
fields and business authorization checks in the host application.

```ts
import { createRuleRegistry, type RuleExtension } from '@formivue/rules'

const extensions: RuleExtension[] = [
  {
    operators: {
      startsWith: {
        kind: 'string',
        label: 'Starts with',
        test: (a, b) => typeof a === 'string' && a.startsWith(String(b)),
      },
    },
    actions: {
      disable: {
        kind: 'boolean',
        label: 'Disable',
        apply: (field, value) => {
          field.disabled = Boolean(value)
        },
      },
    },
  },
]
validateRuleDocument(rules, createRuleRegistry(extensions))
const session = createRuleEngine({ form, rules, extensions })
```

Duplicate registrations and unknown definitions fail validation. The document
cannot load extensions or evaluate code.

## Field paths

Use `mapRulePaths` to rewrite condition fields, aggregate sources and action targets, including
disabled rules, nested groups and both branches. The original document and
literal values are preserved. When no path changes it returns the same object.

```ts
import { mapRulePaths, remapRulePath } from '@formivue/rules'

const paths = new Map([
  ['customer', 'account'],
  ['customer.email', 'contact.email'],
])
const updated = mapRulePaths(rules, (path) => remapRulePath(path, paths))
```

The longest matching prefix wins at a segment boundary. Each input path
is resolved once, so a swap cannot accidentally apply both changes.

## Table totals and group subtotals

Pass the active footer definitions to the engine. A standalone application
can supply them directly. A schema host can use `getArrayFooters(schema)`
from `@formivue-design/formivue-runtime`. The designer preview does this
automatically. Recreate the engine if the schema configuration changes.

```ts
const session = createRuleEngine({
  form,
  rules,
  footers: [
    {
      field: 'lines.*.amount',
      aggregate: 'sum',
      groupBy: 'lines.*.category',
    },
  ],
})
session.start()
```

Use `footerTotal` or `footerSubtotal` in a formula, on either side of a
numeric comparison or as a `setValue` action value. For example, compute
the amount outside the Services group and require a note on each row
whose group exceeds the budget.

```json
{
  "version": "1.0",
  "rules": [
    {
      "id": "balance",
      "name": "Other categories",
      "when": { "always": true },
      "then": [
        {
          "target": "balance",
          "action": "setValue",
          "value": {
            "formula": "subtract",
            "left": { "aggregate": "footerTotal", "field": "lines.*.amount" },
            "right": {
              "aggregate": "footerSubtotal",
              "field": "lines.*.amount",
              "group": "Services"
            },
            "rounding": { "decimals": 2 }
          }
        }
      ]
    },
    {
      "id": "over-budget",
      "name": "Explain group spending",
      "when": {
        "field": "budget",
        "operator": "lt",
        "value": { "aggregate": "footerSubtotal", "field": "lines.*.amount" }
      },
      "then": [
        { "target": "lines.*.note", "action": "setRequired", "value": true }
      ],
      "else": [
        { "target": "lines.*.note", "action": "setRequired", "value": false }
      ]
    }
  ]
}
```

The footer operation comes from the source column. The rule reads numeric
data before display formatting. Explicit rounding also enables decimal
accumulation for sums and averages. References are scoped to the list's
rows or their immediate parent, so each nested list stays independent.

Omit `group` on a row to follow its current group. A parent or form rule
must specify a group. Use an exact string, number, boolean or `null` for
unassigned rows. Empty groups follow the normal empty aggregate semantics.
Missing footer definitions or missing grouping settings yield null.

By default, when a footer definition includes a `filter`, both `footerTotal` and
`footerSubtotal` use the matching rows in conditions, actions and formulas.
The runtime's `getArrayFooters` resolves designer IDs automatically. For
headless use, supply item-relative field paths inside the filter.

```json
{
  "field": "lines.*.amount",
  "aggregate": "sum",
  "groupBy": "lines.*.category",
  "filter": {
    "mode": "all",
    "conditions": [{ "field": "details.paid", "operator": "eq", "value": true }]
  }
}
```

The filter controls which rows contribute to the result. Row rules still run
on every row. Direct aggregate operands such as `sum` remain independent of
the footer.

A footer definition can override `filter` independently with `totalFilter`
for `footerTotal` and `subtotalFilter` for `footerSubtotal`. Both accept
the same item-relative conditions as `filter`. Use `{ "mode": "all", "conditions": [] }`
to include all rows for one operation. The subtotal filter applies to both
explicit groups and current-row groups. The runtime projects these settings
from the numeric field when exporting definitions with `getArrayFooters`.

### Named calculations

The field path and optional `footerId` identify a calculation. The runtime
projects each entry's `id` to `footerId` in the definitions returned by
`getArrayFooters`. Pass the definitions to the engine as usual. For example,
the following operand reads a specific calculation.

```json
{
  "field": "lines.*.amount",
  "aggregate": "footerSubtotal",
  "footerId": "paid",
  "group": "Services"
}
```

Use the same reference in conditions, formulas and actions. Omit
`footerId` to read the original calculation. A missing ID or incompatible
scope yields null. Reordering or renaming labels has no effect on a rule.

### Footer values and rounding adjustments

Set `footerValue` independently on each `footerTotal` or `footerSubtotal`
reference in a condition, action or formula. The default `raw` keeps the
aggregate before display rounding. The `rounded` option uses the rounding
of the selected calculation and level before distribution. A
`footerSubtotal` also accepts `adjusted` for the subtotal after distribution
and `adjustment` for the signed correction alone. A `footerTotal` accepts
only `raw` and `rounded`. For example,
the following formula calculates the rounding difference.

```json
{
  "formula": "subtract",
  "left": {
    "field": "lines.*.amount",
    "aggregate": "footerTotal",
    "footerId": "paid",
    "footerValue": "raw"
  },
  "right": {
    "field": "lines.*.amount",
    "aggregate": "footerTotal",
    "footerId": "paid",
    "footerValue": "rounded"
  },
  "rounding": { "decimals": 3 }
}
```

With a raw sum of 1.005 and two display decimals using half-even rounding,
the rounded operand is 1.00 and the difference is 0.005. A reference's
optional `rounding` applies after selecting its value. Formula rounding
applies after the operation.

Use `getArrayFooters(schema)` for the runtime's resolved settings. Headless
callers can specify `totalRounding` and `subtotalRounding` on a footer
definition, for example `{ "decimals": 2, "mode": "halfEven" }`. Precision
is in data units (0–20). For a percentage shown with one decimal, supply
three decimals for its ratio. The optional `exact` flag defaults to true.
The runtime sets it to false for inherited formats that round the numeric
summary. Without a rounding definition for the requested level, the
rounded and adjusted values equal the raw value and the adjustment is
zero. A missing calculation still yields null.

Set `stage` on each rounding definition to choose when to round.
For example, `totalRounding: { decimals: 2, mode: 'halfUp', stage: 'row' }`
sums amounts rounded individually to two decimals. The default `final`
rounds the aggregate. Row rounding always uses decimal arithmetic and
applies after row filtering. Averages also round the quotient at the
chosen precision. Raw references ignore both rounding stages.

### Summing rounded subtotals

A footer definition's `totalSource` defaults to `rows`. For a calculation
with both levels, use `roundedSubtotals` with `groupBy` and
`subtotalRounding` to add its rounded group results. The runtime projects
these settings automatically. The subtotal filter determines membership.

For this source, a raw `footerTotal` is the exact sum of the rounded
subtotals before grand total rounding. A rounded reference applies
`totalRounding` once to that sum. For example, two subtotals of 1.28
give 2.56 raw and 2.5 rounded down to one decimal. The grand total is calculated before any difference is distributed.

For a grouped sum with both rounding settings, enable `distributeRounding`
to match the displayed grand total. Each `footerId` can have a separate
distribution method. Use `footerValue: 'adjusted'` to follow the displayed
subtotal. It equals `rounded` whenever the group receives no correction,
including when distribution is off or row selections differ.

When distribution is enabled, set `roundingDistribution` on the footer
definition to choose a method. The default is `{ method: 'largestRemainder' }`.
Use `{ method: 'proportional' }` for absolute amount weights or
`{ method: 'designated', group: 'C' }` to adjust group C. Use the raw
typed key, including `null` for unassigned rows. A missing target or zero
total weight falls back to largest remainders.

### Measuring a subtotal correction

Use `footerValue: "adjustment"` in an operand, condition or action to read
the signed difference between the adjusted and rounded subtotals. For a
raw value of 1.005 rounded up to 1.01 and then reduced to 1.00, this
reference returns −0.01. An increase gives a positive amount. A group
that receives no correction returns zero, including when distribution is
disabled. The amount uses data units, including ratios for percentages.

```json
{
  "field": "lines.*.amount",
  "aggregate": "footerSubtotal",
  "group": "A",
  "footerValue": "adjustment"
}
```

Add `footerId` to select a named calculation. In a row rule, omit `group`
to follow the current group, or use `null` for unassigned rows. For example,
the following condition detects a reduction in the current group's paid
subtotal.

```json
{
  "field": "lines.*.amount",
  "aggregate": "footerSubtotal",
  "footerId": "paid",
  "footerValue": "adjustment",
  "operator": "lt",
  "value": 0
}
```

The designer automatically upgrades older project archives. For standalone
JSON known to predate the separate subtotal modes, validate the document
and call `upgradeLegacySubtotalValues(document)` once before using or saving
it. This preserves the former displayed value by mapping rounded subtotal
references to adjusted ones. New documents use the explicit modes directly.

## Lightweight condition operators

`@formivue/rules/conditions` exports `isRulePath`, `createConditionOperators()`
and the `Operator` and `Literal` types. The factory returns a map of built-in
operators with their operand kinds and comparison functions. This entry
has no runtime imports. Use the root registry for custom extensions, field
actions and complete rule documents.

## Additional entry points

- `@formivue/rules/conditions` — Import `createConditionOperators` and `isRulePath` independently of the rule engine.


## Explicit rule actions

Set `mode: 'manual'` to exclude a rule from automatic passes. Keep `enabled` true to make it callable. Disabling a rule blocks both paths.

- `engine.evaluateRule(id)` evaluates a single enabled rule and plans operations without changing the form. Traces mark these operations as `planned`.
- `engine.applyRule(id)` reads current values, checks destinations and applies the winning operations for that rule. A subscribed engine can then run automatic cascades.
- Both return `matched`, `evaluated`, `matches`, `planned` and `applied`. For tables, `matched` means at least one row matched. Counts exclude subsequent cascades.
- `engine.evaluate()` retains its existing behavior of applying automatic rules.

For button commands, install the optional `@formivue/actions` peer and call `registerRuleActions(registry, engine, allow)`. The optional policy receives the rule ID, a boolean indicating write access and the action target. Keep the returned release function for cleanup.

## Package links

[npm](https://www.npmjs.com/package/@formivue/rules) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/rules) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
