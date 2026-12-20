# @formivue-design/rule-builder

A controlled Vue 3 editor for [Formivue rule documents](https://github.com/stefapi/formivue-design/blob/main/manager/rules/README.md).
The host owns storage, preview and execution. No designer context is required.

## Installation

```sh
npm install @formivue-design/rule-builder vue@^3.5.0
```

The example imports `@formivue/rules` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue/rules
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/structure-editor`, `@formivue/rules`.

## Usage

Keep the draft in the parent component. Supply field metadata so the editor can offer operators appropriate to each field.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RuleBuilder, type RuleField } from '@formivue-design/rule-builder'
import type { RuleDocument } from '@formivue/rules'
import '@formivue-design/rule-builder/styles.css'

const rules = ref<RuleDocument>({ version: '1.0', rules: [] })
const fields: RuleField[] = [
  { path: 'country', label: 'Country', type: 'string' },
  { path: 'amount', label: 'Amount', type: 'number' },
]
</script>

<template>
  <RuleBuilder v-model="rules" :fields="fields" locale="en" />
</template>
```

Use `string` (default), `number` or `boolean` for scalar fields. Use `locale`
for English, French or Spanish. The optional `extensions` prop accepts the
same registry definitions as the engine. Validate external documents before
binding them. A warning in a selector indicates a missing field or definition.

Set the optional `activeRuleId` prop to display a single rule while keeping
the full document in `v-model`. Omit it to display all rules. When adding or
removing rules in this mode, update the selected ID in the host.

## Playground

From the repository root, run `pnpm start:playground` after installing dependencies. Drag two inputs onto the canvas.
Open **Rules**, add a rule, enter **FR** as the first field's expected value
and select **Read only** for the second field. Add an **Otherwise** action
on the same field with **Read only** set to **No**. Choose **Test** and
change the first input to and from **FR**. Expand the rule in the
[debugger](https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/README.md) to check which branch ran and
how the second field changed. Choose **Reset simulation** for a fresh test.

The dialog uses a fresh preview form and scalar canvas fields, including
fields inside layouts, nested objects, ArrayCards and ArrayTable. For
repeated rows choose **Add rule · Each row of** followed by the array name.
The editor offers fields from that row as action targets. Conditions can also
read parent rows and form fields. In standalone mode pass fields such as
`{ path: 'lines.*.quantity', type: 'number' }` in the same list as scalar fields. Use **rules.json** to download a separate file or load one, then
choose **Apply** to commit the rules. **Cancel** discards unfinished edits.

The standard **Preview** runs the applied rules on the canvas or the active
data document. The designer follows field IDs across canvas renames and moves,
including moves of a parent object. The editor and its JSON file use the selected
variant's paths. Preview continues using the last applied document until you
apply the new variant. All variants share one rule set. If you delete a field
and create a replacement with a different ID, verify the reference manually.
Test data drafts are independent. Applying rules stores them in local project state and in the
next **Export project** archive under `state.extensions.rules`. Save canvas
edits with the designer's normal Save command. Importing an older project
clears the previous rules. Rules never grant JavaScript trust.

## Aggregates

For a running total, add a form rule, choose **Always**, then **Set value**
on a numeric output field. Select **Sum** and choose the **Source column**
from the repeatable fields. Use a rule on the parent row for per-order totals.

To flag duplicate codes, add a rule for each row and choose **This row is
duplicated** for the code column. Compare with **Yes** and configure both
branches so correcting a code clears the flag. Use **Has duplicates** for
a single warning on the form.

## Formulas

Choose **Each row of** for a line calculation or **Form** for a global one.
Select **Always**, choose a numeric target and **Set value**, then click
**Formula**. Select the left field, operation and right field. For example,
multiply quantity by unit price. Each operand also offers **Fixed value**,
a nested **Formula** or a numeric aggregate. Nested boxes group operations.
The target is excluded from its own sources.

For a conditional rule, select a numeric field and a comparison, then use
**Formula** to calculate the comparison value. Invalid calculations clear
the numerical output or make the comparison false.

## Decimal precision

Choose **Decimal places** on a formula, sum, average, minimum or maximum.
Select 0 to round to an integer, or 1 through 15 for fractional digits.
Choose a **Rounding mode** or keep the default nearest value with ties
away from zero. Select **No rounding** to remove the setting.

For an invoice, round the line formula to cents to sum the amounts as billed.
To round only the total, leave the line formulas unrounded and set decimal
places on the sum. The precision setting on a numeric input controls display
separately.

## Using a list footer

Configure a footer calculation on a numeric field. Select **Table total**
or **Group subtotal** in a condition, under **Compare with**, in a formula
operand or as a value to assign. A subtotal requires a grouping field.
Choose **Current row group** in a row rule, **Specific group** to enter
a stored group value, or **Unassigned** for rows without a category.

Standalone editors can attach the footer metadata to a numeric field.

```ts
const amount: RuleField = {
  path: 'lines.*.amount',
  type: 'number',
  footer: { aggregate: 'sum', groupBy: 'lines.*.category', label: 'Amount' },
}
```

Include the grouping field and its type in the field list. Supply the same
definitions to the [engine](https://github.com/stefapi/formivue-design/blob/main/manager/rules/README.md#table-totals-and-group-subtotals)
when evaluating rules.

For several calculations on one numeric field, supply the complete list
as `RuleField.footers`. Each entry has the same metadata as `footer`, with
a stable `footerId` for named calculations. The list takes precedence over
`footer`. Include the original calculation without an ID if it is available.
The selector offers only calculations eligible for the selected operation.

Choose **Raw value** (the default) or **Rounded value** for each total
or subtotal. For subtotals, **Rounded value** uses the result before
distribution. **Adjusted value** includes the correction allocated to
the group. Without a correction it equals **Rounded value**.
Choose **Rounding adjustment** to read the correction alone. A change
from 1.01 to 1.00 gives −0.01. An unchanged subtotal gives zero.
The choice is independent for each operand and each side of a comparison.
For example, compare the rounded amount with a payment threshold while
using the raw amount to calculate tax. The **Decimal places** control
can apply an additional rounding step to each source.

The **Sum of rounded subtotals** indicator identifies totals that add the
rounded group values. For these totals **Raw value** reads their sum
before the final rounding step.


Select **Action only** to store `mode: 'manual'` and keep an enabled rule out of automatic evaluation. Buttons can still evaluate or apply it explicitly. Clearing **Enabled** also blocks explicit execution.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/rule-builder) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/rule-builder) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
