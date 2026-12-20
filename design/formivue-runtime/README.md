# @formivue-design/formivue-runtime

Standard Vue bindings for rendering Formivue schemas. `Materials` includes
fields, form layouts, repeatable rows, and read-only presentation.
Array controls use the browser's language and provide English, French and
Spanish labels.

## Installation

```sh
npm install @formivue-design/formivue-runtime vue@^3.5.0
```

The example imports `@formivue/core` and `@formivue/vue` directly. To run it, declare these packages in your application as well.

```sh
npm install @formivue/core @formivue/vue
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Optional peer** — `@babel/types@^7.29.0` for strict Vue declaration checks.
- **Formivue dependencies** (installed by npm) — `@formivue-design/vue-ui`, `@formivue/actions`, `@formivue/core`, `@formivue/grid`, `@formivue/json-schema`, `@formivue/reactive`, `@formivue/reactive-vue`, `@formivue/shared`, `@formivue/vue`.
- **Third-party dependencies** (installed by npm) — `@lucide/vue`, `classnames`, `dompurify`.

## Usage

Import the runtime stylesheet after Tailwind CSS. It registers the sources
for the runtime bindings and UI controls. The application supplies the
[theme tokens](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md).

```css
@import 'tailwindcss';
@import '@formivue-design/formivue-runtime/styles.css';
```

```ts
import { h } from 'vue'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'

const form = createForm()
const { SchemaField } = createSchemaField({ components: Materials })

const schema = {
  type: 'object' as const,
  properties: {
    name: {
      type: 'string' as const,
      title: 'Name',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  },
}

export function renderForm() {
  return h(FormProvider, { form }, () =>
    h(Materials.FormLayout, {}, () => h(SchemaField, { schema })),
  )
}
```

Use the same release of the Formivue packages throughout the application.

The [engine demo](https://github.com/stefapi/formivue-design/blob/main/examples/vite-usage/README.md) uses this package to
render a designer export. Add the
[advanced](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md) or
[chart](https://github.com/stefapi/formivue-design/blob/main/design/charts-runtime/README.md) registry when the schema uses those
components.

## Numeric display

Configure `NumberPicker` through `x-component-props`. These settings apply
to editable fields, read-only presentation and fields inside repeatable rows.

```json
{
  "type": "number",
  "x-component": "NumberPicker",
  "x-component-props": {
    "format": "currency",
    "currency": "EUR",
    "locale": "fr-FR",
    "precision": 2,
    "useGrouping": true
  }
}
```

- `format` accepts `decimal`, `currency` and `percent`. Explicit formats use
  the browser language by default. Set `locale` to a language tag such as
  `fr-FR` or `en-US` for consistent rendering across devices.
- `currency` takes a three-letter ISO 4217 code and defaults to `EUR`.
  It chooses a display unit without converting the amount.
- `precision` fixes the number of displayed decimal places. When omitted,
  currencies use their usual fraction digits, percentages show up to two
  and ordinary numbers up to three. Set `useGrouping` to false to hide
  grouping separators.
- Percentages store ratios. Typing `12,5` in a French percentage field
  stores `0.125`. Bounds and explicit steps also use ratios. The default
  increment for percentages is one percentage point.
- Focusing a formatted field reveals the editable digits. Clearing it emits
  null. Calculations and form submission use numeric values. Set rounding
  on the business rule if a calculated amount must itself be rounded.

## List footers

Set `footerAggregate` on one or more NumberPicker fields in a repeated
item. The optional `footerLabel` replaces the default caption. Set
`footerGroupBy` on ArrayCards or ArrayTable to a field ID or a dot-separated
path relative to the item. For example, these props belong to the list.

```json
{
  "x-component": "ArrayCards",
  "x-component-props": { "footerGroupBy": "category" }
}
```

With a sibling field named `category`, the following amount field adds
a subtotal per category and a grand total across all rows.

```json
{
  "type": "number",
  "x-component": "NumberPicker",
  "x-component-props": {
    "format": "currency",
    "locale": "fr-FR",
    "currency": "EUR",
    "precision": 2,
    "footerAggregate": "sum",
    "footerLabel": "HT"
  }
}
```

The footer uses the common item template and groups rows in order of first
appearance. Empty grouping keys share an unassigned group. Nested lists
calculate independently. Without a grouping field only the total appears.

- `sum`, `average`, `min` and `max` use finite numeric values. The empty
  sum is zero. Other empty results show an em dash.
- `count` counts all rows and displays an integer without a unit.
- `none` or an omitted setting disables the field's calculation.

Formatting applies after aggregation. By default, the overall average uses the individual
values across all groups. Footer values are display-only and never enter
the submitted data. To store a total or use a specific rounding policy, use
an aggregate rule targeting a separate numeric field.

### Conditional totals

Add `footerFilter` to the list's `x-component-props` to include only matching
rows by default in footer calculations. For example, to sum positive paid amounts
by category, use the following settings with the amount field above.

```json
{
  "footerGroupBy": "category",
  "footerFilter": {
    "mode": "all",
    "conditions": [
      { "field": "status", "operator": "eq", "value": "paid" },
      { "field": "amount", "operator": "gt", "value": 0 }
    ]
  }
}
```

Fields use a designer ID or a path relative to the item, such as
`details.status`. Use `all` for every condition or `any` for at least one.
Equality (`eq`, `neq`) respects the JSON type. Numeric comparisons (`gt`,
`gte`, `lt`, `lte`) use finite numbers. Text matching with `contains` is
case-sensitive. Omit `value` for `empty` and `notEmpty`. Missing values,
null, blank text and empty arrays count as empty.

Excluded rows stay visible and are submitted normally. Only groups with
matching rows appear. If no rows match, the overall sum and count are zero
and other calculations display an em dash. An invalid filter or unresolved
field excludes all rows for calculations using that filter.

### Independent footer filters

Set `footerTotalFilter` and `footerSubtotalFilter` on a NumberPicker's
`x-component-props`. Each replaces the list filter for that calculation.
Omitting either setting inherits `footerFilter` for that calculation.
Use an empty `all` filter to include all rows regardless of the list filter.

For example, the following amount field totals paid invoices and shows
all invoices in each category subtotal. A neighboring field can keep
the list filter or use its own conditions.

```json
{
  "footerAggregate": "sum",
  "footerTotalFilter": {
    "mode": "all",
    "conditions": [{ "field": "status", "operator": "eq", "value": "paid" }]
  },
  "footerSubtotalFilter": { "mode": "all", "conditions": [] }
}
```

A group appears if any subtotal includes a row in it. Other cells in that
group use the usual empty results when they have no matching rows. Because
filters can differ, the sum of subtotals may differ from the grand total.

### Multiple calculations per numeric field

Add `footerCalculations` to a NumberPicker's `x-component-props`. The
runtime displays these entries in order after the optional original
`footerAggregate`. A field can also use the list alone.

```json
{
  "footerCalculations": [
    {
      "id": "paid",
      "aggregate": "sum",
      "label": "Paid",
      "scope": "both",
      "filter": {
        "mode": "all",
        "conditions": [{ "field": "status", "operator": "eq", "value": "paid" }]
      }
    },
    {
      "id": "open",
      "aggregate": "sum",
      "label": "Outstanding",
      "scope": "total",
      "filter": {
        "mode": "all",
        "conditions": [{ "field": "status", "operator": "eq", "value": "open" }]
      }
    },
    {
      "id": "peak",
      "aggregate": "max",
      "label": "Largest invoice",
      "scope": "subtotal",
      "filter": { "mode": "all", "conditions": [] }
    }
  ]
}
```

Each ID must be unique within its field. Use ASCII letters, digits,
underscores and hyphens. Keep the ID stable when changing labels, order
or operations. The default scope is `both`. Entries without a filter
inherit the list filter. A subtotal requires a list grouping field.
By default, each entry inherits the field's numeric formatting except row counts.

### Formatting individual totals and subtotals

For the original calculation, set `footerTotalFormat` and
`footerSubtotalFormat` on the NumberPicker. Each additional calculation
accepts its own `totalFormat` and `subtotalFormat`. For example, the
following props show a total in whole euros and subtotals in cents.
The second calculation displays the average with three decimals overall and two per group.

```json
{
  "format": "currency",
  "currency": "EUR",
  "locale": "fr-FR",
  "footerAggregate": "sum",
  "footerTotalFormat": { "precision": 0, "roundingMode": "halfEven" },
  "footerSubtotalFormat": { "precision": 2, "roundingMode": "halfUp" },
  "footerCalculations": [
    {
      "id": "average",
      "aggregate": "average",
      "label": "Average",
      "totalFormat": {
        "format": "decimal",
        "precision": 3,
        "roundingMode": "floor"
      },
      "subtotalFormat": {
        "format": "decimal",
        "precision": 2,
        "roundingMode": "trunc"
      }
    }
  ]
}
```

Each section independently inherits the field's `format`, `currency`,
`locale`, `useGrouping` and `precision`. Counts default to unitless integers.
Percentage precision applies to the displayed percentage, so 0.125 with
one decimal displays as 12.5% in English. A currency code sets the unit
without converting amounts.

| Rounding mode | Effect                                               |
| ------------- | ---------------------------------------------------- |
| `halfUp`      | Round to nearest, with ties away from zero (default) |
| `halfEven`    | Round to nearest, with ties to the even digit        |
| `floor`       | Round toward negative infinity                       |
| `ceil`        | Round toward positive infinity                       |
| `trunc`       | Round toward zero                                    |

### When to round

Set `roundingStage` independently in each format object. The default
`final` aggregates matching values before rounding. With `row`, the
calculation rounds each matching value first, using that calculation's
precision and rounding mode. An average can still require rounding after
division. Counts ignore this option.

For example, the following NumberPicker props sum individually rounded
amounts for the overall total and round each group only after summing.

```json
{
  "footerAggregate": "sum",
  "footerTotalFormat": {
    "precision": 2,
    "roundingMode": "halfUp",
    "roundingStage": "row"
  },
  "footerSubtotalFormat": {
    "precision": 2,
    "roundingMode": "halfUp",
    "roundingStage": "final"
  }
}
```

The same setting is available in `totalFormat` and `subtotalFormat` on
each additional calculation. By default, the overall total uses its own matching
rows independently of how the subtotals display.
Submission values and raw rule operands stay unchanged. The definitions
returned by `getArrayFooters(schema)` include effective numeric rounding
settings for the rules engine. Select `footerValue: "rounded"` on a
reference to follow the rounding stage. Use `footerValue: "adjusted"` on a
subtotal to include its share of a rounding difference. A displayed 12.5% yields the
numeric ratio 0.125 regardless of locale.

### Grand total source

Set `footerTotalSource` on a grouped ArrayTable or ArrayCards to
`rows` (default) or `roundedSubtotals`. The latter sums numeric subtotals
after each group's filter, aggregation and rounding. Each calculation
uses only its own groups, including the unassigned group. Empty cells
contribute nothing and an empty sum is zero.

```json
{
  "x-component": "ArrayTable",
  "x-component-props": {
    "footerGroupBy": "category",
    "footerTotalSource": "roundedSubtotals"
  }
}
```

A NumberPicker can override the default with `footerTotalSource`. Each
additional entry in `footerCalculations` can override it with `totalSource`.
Omit the override to inherit the list setting. Ungrouped lists and
total-only entries always aggregate rows.

The sum uses the rounded values in data units, including ratios for
percentages. It does not apply the total's row filter or row rounding
stage. Its final formatting still uses the total's own precision and mode.

### Distributing rounding differences

Set `footerDistributeRounding` to `true` in the grouped list's
`x-component-props` to balance each sum against its displayed grand total.
The default is off. This works with either grand total source, including
a final rounding of the sum of rounded groups. A row-based total and its
subtotals must include the same rows. Other aggregates and calculations
with only one level are unaffected.

Use the optional `footerRoundingDistribution` object on the same list.

- `{ "method": "largestRemainder" }` is the default. Whole units are shared
  evenly. Remaining units go first to groups rounded down the most for a
  positive difference, or up the most for a negative one.
- `{ "method": "proportional" }` weights each group by its absolute amount
  before final rounding, including any configured row rounding. Whole units
  follow each quota, then the largest fractional quotas receive spare units.
- `{ "method": "designated", "group": "C" }` assigns the entire difference
  to the specified group. Use the original string, number, boolean or
  `null` for unassigned rows.

If all weights are zero or the designated group has no eligible values,
the default method applies. Group keys break ties. Adjusted amounts can
show extra decimal places when the grand total requires finer precision.
The original rows and their submitted values stay unchanged.

### Overriding distribution per sum

On the numeric field, set `footerRoundingDistribution` for the primary sum.
Set `roundingDistribution` on individual `footerCalculations` entries.
Either option can enable distribution independently of the list switch.
Omitting the option inherits the list setting directly. Use
`{ "method": "none" }` to disable distribution for one calculation.

For example, the following NumberPicker properties allocate the primary
sum proportionally, assign another sum's difference to the Trade group
and leave a third sum's rounded subtotals unchanged.

```json
{
  "footerAggregate": "sum",
  "footerRoundingDistribution": { "method": "proportional" },
  "footerCalculations": [
    {
      "id": "trade",
      "aggregate": "sum",
      "roundingDistribution": { "method": "designated", "group": "Trade" }
    },
    {
      "id": "independent",
      "aggregate": "sum",
      "roundingDistribution": { "method": "none" }
    }
  ]
}
```

### Showing rounding adjustments

Set `footerShowAdjustment` to `true` in the grouped ArrayTable or
ArrayCards component's `x-component-props`. The default is off.
Each eligible subtotal with distribution enabled shows its signed share
in parentheses next to the adjusted amount, including zero for an
unchanged group. Grand totals, calculations with distribution disabled
and sums based on different row selections omit the annotation.

The share uses the subtotal's locale, currency or percentage format and
retains any extra decimal places required by the allocation. Each note
has `data-slot="footer-adjustment"` and a localized accessible label.
This setting only affects presentation. The numeric share remains
available to rules through `footerValue: "adjustment"` in either mode.

To override the list default, set `footerShowAdjustment` on the NumberPicker
for its primary sum and `showAdjustment` on each named calculation. Use
`true` to show the adjustment or `false` to hide it. Omit the property to
follow the list default directly. For example, on a list with distribution
enabled, the following field hides the primary adjustment, shows the paid
adjustment and leaves the pending adjustment under list control.

```json
{
  "footerAggregate": "sum",
  "footerShowAdjustment": false,
  "footerCalculations": [
    { "id": "paid", "aggregate": "sum", "showAdjustment": true },
    { "id": "pending", "aggregate": "sum" }
  ]
}
```

### Tree selection and branch loading

In TreeSelect multiple mode, set `independent` to select parents and children
separately. The limit then counts each selected value. Set `leavesOnly` to
hide branch labels from the summary without changing submitted IDs.
Enable `virtual` for a window of fixed-height rows.

For on-demand data set `lazy: true` on both the component and each unloaded
branch. Register a loader in the Vue host. This keeps functions outside the
JSON document. For example, an application can supply its own catalog.

```ts
import { TreeBranchLoaderKey } from '@formivue-design/vue-ui'

app.provide(TreeBranchLoaderKey, async ({ value }) => {
  if (value === 'fr') return [{ label: 'Paris', value: 'paris' }]
  return []
})
```

Return unique IDs across the tree. Opening a branch loads its children
once for that instance and options list. Reopen a failed branch to retry.
Search and cascading selection operate on loaded nodes.

### Periods, files and editable tables

- DatePicker and DatePicker.RangePicker accept `picker` values `date`,
  `week`, `month`, `quarter` and `year`. Weeks start on Monday. A single
  date stores the first day of the period. A range includes its last day.
  Set `presets` to offer today and the current week, month, quarter and year.
- Upload and Upload.Dragger accept `gallery` for image previews and
  `reorderable` for move buttons. Moving a file preserves its UID and
  updates the submitted array without sending another request.
- ArrayTable supports `groupRows` alongside `footerGroupBy`. This groups
  editable rows visually while retaining the original array indexes and
  footer calculations. Enable `resizable` to drag column edges or focus a
  separator and use Left and Right. Designer resizing saves the column width
  in the schema. Runtime resizing is local to the view.

## Explicit form actions

Wrap `SchemaField` in `FormActionProvider` inside the existing `FormProvider`.
The provider manages one engine per form and disposes pending work on unmount.
Pass stable options and registry objects. Replacing either starts a new session.

```ts
import { FormActionProvider } from '@formivue-design/formivue-runtime'

// Reuse h, form, FormProvider and SchemaField from the example above.
const actions = {
  onSubmit: async (values: object) => {
    // Replace this local example with the application's delivery callback.
    console.log('Validated field count', Object.keys(values).length)
  },
}
const page = {
  type: 'object',
  properties: {
    ...schema.properties,
    check: { type: 'void', 'x-component': 'Button' },
    send: { type: 'void', 'x-component': 'Submit' },
    undo: { type: 'void', 'x-component': 'Reset' },
  },
}
const renderPage = () =>
  h(FormProvider, { form }, () =>
    h(FormActionProvider, { options: actions, locale: 'fr' }, () =>
      h(SchemaField, { schema: page }),
    ),
  )
```

The default click commands are `form.validate`, `form.submit` and `form.reset`.
An explicit `x-actions` document replaces that default. A single
`form.validate` or `field.validate` command under `events.blur` without
`events.click` runs when the button loses focus. The click itself does
nothing in this mode. Provide `options.focus` for `field.focus` when the
target field has no focus handler. Buttons remain disabled
without a provider or a required capability. The provider accepts a base
`registry`, an authorized expression reader `read` and a `result` listener.
`options.allow` can restrict individual form commands.

Use `x-component-props` for `label`, `variant` (primary, default, text, link or
danger), `size` (small, middle or large), `block`, `iconPosition` (start or end)
and `icon` (none, ClipboardCheck, Send, RotateCcw, Check, Save, Plus, ArrowRight,
Download or Trash2). Translate labels through the UI document's
`x-i18n[locale].props.label`. An empty label follows the provider locale
in English, French or Spanish.

### Reusable sequences

Take `x-action-library` out of the form layout attributes and pass its value
as the `library` prop on `FormActionProvider`. A button references an entry
through `action.call`. Keep the library stable during a run and replace it
when a new revision arrives. Scoped navigation buttons inherit the library.
The optional library remains separate from submitted values.

### Confirmation and execution feedback

A button can run the following `x-actions` document when the provider has an
`onSubmit` callback.

```json
{
  "version": 1,
  "events": {
    "click": [
      { "id": "ask", "type": "ui.confirm", "message": "Send the request?" },
      { "id": "send", "type": "form.submit" },
      {
        "id": "sent",
        "type": "ui.notify",
        "level": "success",
        "message": "Request sent."
      }
    ]
  }
}
```

The provider presents one question at a time, invalidates the question when
values or fields change, and shows up to four dismissible messages. User-facing
errors use localized summaries. Application messages remain plain text in the
language supplied by the author. The button exposes `aria-busy` and
`data-action-state` for pending and terminal states. A new activation starts the
sequence from the beginning. No failed submission is automatically retried.

Listen to `start` to clear previous application status and `result` to consume
the execution result. Register your own `ui.confirm` or `ui.notify` handler on
the base registry to replace the corresponding default.

## Additional entry points

- `@formivue-design/formivue-runtime/bindings` — Use the field adapters without importing the full material registry.


## Restricting button actions

Set `restricted` on `FormActionProvider` when rendering an imported project.
The provider disables all commands unless its host-supplied `authorize`
callback explicitly grants them. This includes implicit Submit and Reset
presets. An unavailable button exposes its reason via `aria-describedby`.
Changing the authorization props disposes the previous engine and cancels
pending actions. Keep permissions in the host, separate from form metadata
and the rendering trust setting.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/formivue-runtime) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/formivue-runtime) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
