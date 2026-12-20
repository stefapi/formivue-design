# @formivue-design/formivue-vue

Add standard form controls, layouts and repeatable lists to a Vue designer. Each material includes canvas behavior and a palette resource.

## Installation

```sh
npm install @formivue-design/formivue-vue vue@^3.5.0 @formivue/core @formivue/json-schema @formivue/reactive @formivue/reactive-vue @formivue/shared @formivue/vue
```

## Dependencies

- **Required peers** — `vue@^3.5.0`, `@formivue/core@^3.1.0`, `@formivue/json-schema@^3.1.0`, `@formivue/reactive@^3.1.0`, `@formivue/reactive-vue@^3.1.0`, `@formivue/shared@^3.1.0`, `@formivue/vue@^3.1.0`.
- **Installed by npm** — `@formivue-design/core`, `@formivue-design/formivue-runtime`, `@formivue-design/shared`, `@formivue-design/vue`, `@formivue-design/vue-ui`.

## Quick start

Use the canvas components while editing and the material registry when rendering the exported schema.

```ts
import { Form, Field, Input, Materials } from '@formivue-design/formivue-vue'
import { createSchemaField } from '@formivue/vue'

// Pass canvas to ComponentTreeWidget and palette to ResourceWidget.
const canvas = { Form, Field, Input }
const palette = [Input]

// Use the runtime registry for the preview.
const { SchemaField } = createSchemaField({ components: Materials })
```

## Integration

For applications that render schemas, use
[`@formivue-design/formivue-runtime`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-runtime).
The designer entry also exports `Materials` and supplies the designer's
locale to those bindings. In Tailwind stylesheets, import
`@formivue-design/formivue-vue/styles.css` to scan both the runtime and
designer sources.

- **Components** — Input, Input.TextArea, Password, Select, NumberPicker,
  Checkbox, Radio, Slider, Rate, Switch, DatePicker, TimePicker,
  Cascader, TreeSelect, Transfer, Upload, FormItem, FormLayout,
  FormGrid, FormTab, FormCollapse, Card, Space, Text, ObjectContainer,
  Button, Submit, Reset, ArrayCards, ArrayTable (+ `PreviewText` for `readPretty` rendering).
- **Form-friendly contract** — every control follows `value` +
  `onChange(value)`; in Vue the component's events are received **as
  props** (`@change` → `onChange` prop).
- **Behavior / Resource** — every material carries its `Behavior`
  (propsSchema via `createFieldSchema` / `createVoidFieldSchema`,
  `src/components/Field/shared.ts`) and its `Resource` (palette).
- **Setters by name** — the schemas reference `'ReactionsSetter'`,
  `'DataSourceSetter'`, `'ValidatorSetter'` **by name**; the settings
  panel (`@formivue-design/vue-settings-form`) resolves them in its
  component registry — the schemas stay framework-agnostic.

## Action buttons

Add `Button`, `Submit` and `Reset` to both the canvas component map and
the palette. Their resources create void nodes with a click action for
validation, submission or reset. The canvas is inert. Render exported
schemas under `FormActionProvider` in the preview. It is also available
from this package. The host supplies `options.onSubmit` for submission.

The settings panel exposes a translatable label, visual variant, size,
full width, icon and icon position. An empty label uses the current locale.
Use the **Actions** section of `@formivue-design/vue-settings-form` to
configure a click command or validation on blur. Each button owns its own
`x-actions`, including buttons nested inside action groups.

## Component reactions

The `x-reactions` panel of each field opens the **ReactionsSetter**
(`@formivue-design/formivue-setters`): dependencies (`$deps`), state
patches (`fulfill.state`), free-form code (`fulfill.run`). Only run custom JavaScript from trusted authors.

See the [reaction reference](https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/docs/reactions.md)
and the [JSON Schema guide](https://github.com/stefapi/formivue-design/blob/main/manager/vue/docs/guide/json-schema.md).

## Numeric fields

In the **NumberPicker** settings, choose **Display format**, then set
the locale, grouping and displayed decimal places. Currency fields also
accept a three-letter currency code. Percentage fields display a ratio
of 0.15 as 15%. Inside an ArrayCards or ArrayTable item, configure the
field once for all rows, including newly added ones.

The designer supplies its language for formatted fields without a locale.
Set an explicit locale to use the same presentation in the standalone
[runtime](https://github.com/stefapi/formivue-design/blob/main/design/formivue-runtime/README.md#numeric-display).

## Totals and subtotals

1. Inside an **ArrayTable** column or an **ArrayCards** item, select a
   **NumberPicker**. Choose **Footer calculation** and optionally set a
   **Footer label**. Repeat for other numeric fields.
2. Select the list itself and choose **Subtotal by** to group rows by a
   field such as category. Choose **No subtotals** for the overall total only.
3. Under **Filter totals**, add conditions and select **All conditions** or
   **Any condition**. For example, use status equal to paid and amount
   greater than zero. This is the default for all calculations. Remove
   the last condition to include all rows again.
4. Select a **NumberPicker** with a footer calculation. Choose **Total filter**
   and, when grouping is enabled, **Subtotal filter** independently. Each
   setting can use the **Table filter**, include **All rows**, or specify a
   **Custom filter**. Removing the last custom condition restores the table
   filter for that setting. The subtotal filter applies to every group of
   this field. Other fields keep their own settings.
5. Preview the form and edit a row. The total follows field values, including
   calculated amounts. To remove the footer, set every calculation to **None**.

The designer stores the IDs of grouping and filter fields. Renaming a field preserves
the association. The [runtime settings](https://github.com/stefapi/formivue-design/blob/main/design/formivue-runtime/README.md#list-footers)
also work with standalone schemas.

### Several calculations on one field

On a repeated **NumberPicker**, open **Additional calculations** and choose
**Add calculation**. Give each entry a descriptive label, choose its
aggregation and select where it appears. **Total only** and **Subtotals
only** let you use different operations and filters at each level.
**Total and subtotals** uses one configuration for both. Subtotals require a
grouping field on the list.

For example, show the sum of paid amounts, the sum of unpaid amounts and
the highest amount per category, all from one amount field. The arrows
change display order. Labels and positions can change without breaking
rule references. The original footer calculation remains independent.

### Choosing the grand total source

After setting **Subtotal by**, choose **Grand total source** on the
ArrayTable or ArrayCards. **Rows** keeps the original calculation.
**Sum of rounded subtotals** adds each group's rounded result for the
same calculation. For example, two groups of 1.005 rounded to cents
with ties away from zero give 2.02. Summing the original rows and then
rounding gives 2.01.

A NumberPicker and each additional calculation showing both levels can
inherit the list setting or override it. When adding subtotals, set the
filter and rounding stage on the subtotals. The grand total's precision
and mode apply once to their sum. Switch back to **Rows** to use the
independent total filter and row rounding stage again.

This option always adds group results. For an overall average of the
matching rows, choose **Rows**. Without grouping, totals use rows.

### Formatting totals independently

On a repeated **NumberPicker**, expand **Total format** or **Subtotal
format**. The original calculation and each additional calculation have
their own settings. The subtotal section appears when the list groups
rows and the calculation includes subtotals.

Choose a number, currency or percentage format. You can also override the
locale, currency code, grouping separators, decimal places (0–18) and
rounding mode. For example, show an overall amount in euros with two
decimals and display each group amount in whole euros. **Restore defaults**
clears only the selected section.

Choose **When to round** separately for each total and subtotal.
**Final result** is the default. **Each row before aggregation** rounds
each matching amount at the chosen precision before calculating the
summary. For example, two amounts of 1.005 with two decimal places and
ties away from zero yield 2.01 with final rounding and 2.02 with row
rounding. Row counts are unaffected.

The form retains its numeric values. Choose **Rounded value** on a rule
reference to follow the selected stage. **Raw value** aggregates the
original values without rounding. Choose **Adjusted value** to include
the rounding difference allocated to a subtotal.

### Matching subtotals to the grand total

After choosing **Subtotal by**, enable **Distribute rounding differences
across subtotals** on the table or cards. With two groups of 1.005 rounded
to cents, a row-based grand total of 2.01 gives subtotals of 1.00 and 1.01.
The option is off by default. It applies independently to each sum whose
two levels cover the same rows. Changing the row order preserves ties.

Choose **Rounding distribution** on the grouped list. For example, with
groups A = 1.004, B = 9.003 and C = 2.002, the grand total rounds to
12.01 while the individually rounded groups add up to 12.00.

| Method                                | Group receiving the extra cent           |
| ------------------------------------- | ---------------------------------------- |
| Largest remainders (default)          | A, which lost the largest fraction       |
| Proportional                          | B, which has the largest absolute amount |
| Designated subtotal with text value C | C, regardless of row order               |

For a designated subtotal, choose the group type and enter its original
value. You can also choose True, False or Unassigned. If the selected
group disappears or has no numeric values, the list uses largest
remainders until that group is available again.

### Choosing a method per total

Select a numeric field on a grouped table or card list. Each sum shown
at both levels has its own **Rounding distribution** selector, including
each additional calculation on that field.

- **Table setting** follows the current list default. Additional calculations
  inherit directly from the list, independently of the field's primary sum.
- **No distribution** keeps that calculation's subtotals as rounded.
- Pick a method to enable distribution for just that calculation, even
  when distribution is off on the list. Each designated subtotal can have
  a different target group.

Return to **Table setting** to remove an override. Moving a calculation
keeps its method and group with it.

### Showing adjustments next to subtotals

On a grouped table or card list, enable **Show rounding adjustments
beside subtotals**. A subtotal rounded to €1.01 and reduced by one cent
appears as **€1.00 (−€0.01)**. A zero means the group received no share.

The switch is off by default. It also works when only individual sums
enable distribution. Changing it leaves calculations and rules unchanged.

For each grouped sum, use **Rounding adjustment display** on the numeric
field or in an additional calculation. **Table setting** follows the list
switch. **Show** and **Hide** override it for that sum. Each additional
calculation inherits directly from the list, even if the primary sum on
the same field has an override.

**Show** requires an eligible distribution. **Hide** keeps the adjusted
subtotal and the correction available to formulas and conditions.

### TreeSelect

In the designer, enable **Tree Checkable** for multiple selection. Use the
data source editor to nest options under parents. Give each node a unique
string or numeric value. For example, a field can use this schema:

```json
{
  "type": "array",
  "x-component": "TreeSelect",
  "x-component-props": {
    "multiple": true,
    "showSearch": true,
    "showTags": true,
    "allowCreate": true,
    "maxCount": 2
  },
  "enum": [
    {
      "label": "France",
      "value": "fr",
      "children": [
        {
          "label": "Essonne",
          "value": "91",
          "children": [
            { "label": "Évry", "value": 1 },
            { "label": "Massy", "value": 2 },
            { "label": "Orsay", "value": 3, "disabled": true }
          ]
        }
      ]
    }
  ]
}
```

Selecting a branch includes its value and all enabled descendants, even
when search hides some results. Disabled nodes stop propagation. Selecting
all enabled children checks their parent. A partial selection displays a dash.
Only leaves and custom values count toward `maxCount`. Zero or an omitted
limit allows any number. A branch that exceeds the limit is rejected in full.

With `allowCreate`, press Enter to add a new string to the selection.
This leaves the schema unchanged. Open the dropdown to remove individual
tags. Removing a parent tag clears its enabled descendants.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/formivue-vue) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/formivue-vue) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
