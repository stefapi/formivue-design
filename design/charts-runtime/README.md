# @formivue-design/charts-runtime

Render Unovis charts in Vue or in a Formivue schema. Choose a chart family to control which rendering engines enter the bundle.

## Installation

```sh
npm install @formivue-design/charts-runtime vue@^3.5.0
```

The example imports `@formivue/vue` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue/vue
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/vue-ui`, `@unovis/ts`, `@unovis/vue`.

## Quick start

Register the classic chart family, then place the example node in the properties of an object schema.

```ts
import { createSchemaField } from '@formivue/vue'
import { ChartMaterials } from '@formivue-design/charts-runtime/classic'

const { SchemaField } = createSchemaField({ components: ChartMaterials })
const sales = {
  type: 'void' as const,
  'x-component': 'BarChart',
  'x-component-props': {
    rows: [
      { month: 'June', orders: 18 },
      { month: 'July', orders: 26 },
    ],
    xKey: 'month',
    series: [{ key: 'orders', title: 'Orders' }],
  },
}
```

## Integration

Use the named Vue components directly or merge `ChartMaterials` into your
`createSchemaField({ components })` registry. The schema uses the component
name as `x-component`, and passes the mapping in `x-component-props`.

Combine `ChartMaterials` with the
[standard runtime registry](https://github.com/stefapi/formivue-design/blob/main/design/formivue-runtime/README.md) to render charts
alongside form controls. Register the chart classes in the Tailwind entry.

```css
@import 'tailwindcss';
@import '@formivue-design/formivue-runtime/styles.css';
@source '../node_modules/@formivue-design/charts-runtime/dist';
```

Each chart is a void field. Use `BarChart`, `LineChart`, or `AreaChart` with
`rows`, `xKey`, and `series: [{ key, title }]`. In a trusted combined schema
an expression such as `{{ $values.sales }}` can read an ArrayTable. For
three-document forms, declare `bindings.rows` and register the
[chart document contracts](https://github.com/stefapi/formivue-design/blob/main/design/data-schema-charts/README.md). Numeric series
values and categories are matched by row, in source order.

For a chart with one series per group, set `groupKey` to the grouping column,
`valueKey` to the numeric column, and `aggregation` to `'sum'` (the default)
or `'mean'`. For example, with `xKey: 'month'`, `groupKey: 'channel'`, and
`valueKey: 'amount'`, each channel is a series with one value per month.
Categories and groups follow their first occurrence in `rows`. Missing or
non-numeric values are excluded from the aggregation. A category and group
without any numeric values leave a gap.

For `PieChart` and `DonutChart`, use `xKey` for the slice categories and `valueKey`
for the measure. `aggregation` combines repeated categories. Only positive
results produce slices. The data table keeps all category values.

`categoryOrder` accepts `'source'` (the default), `'ascending'`, and
`'descending'`. Sorting categories preserves the values of every series.
`valueFormat` accepts `'auto'` (the default), `'decimal'`, `'euro'`, and
`'percent'`. The explicit formats use the environment's locale and
`decimalPlaces` (2 by default) for the Y axis, tooltip, and data table.
Percentage values use ratios such as `0.25` for 25 percent.

Additional component names and their column mappings are listed below. All
accept the same `rows` prop, including live data from an ArrayTable.

| Type                                        | Column mapping                                                                                                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `StackedBarChart`                           | The same category and series mapping as bar charts                                                                                                                    |
| `ScatterChart`                              | Numeric `xKey` and `valueKey`                                                                                                                                         |
| `BoxplotChart`                              | Category `xKey` and one numeric sample per row in `valueKey`. Whiskers show the minimum and maximum                                                                   |
| `TimelineChart`                             | Lane `xKey`, `startKey`, and `endKey`. Dates use ISO strings or epoch milliseconds                                                                                    |
| `SankeyChart`, `ChordChart`, `NetworkGraph` | `sourceKey`, `targetKey`, and positive `valueKey`. A graph with no measure counts rows. Sankey requires acyclic flows                                                 |
| `HeatmapChart`                              | Column `xKey`, row `groupKey`, and numeric `valueKey`                                                                                                                 |
| `TreemapChart`, `NestedDonutChart`          | Category `xKey`, optional parent `groupKey`, and positive `valueKey`                                                                                                  |
| `RadialBarChart`, `CircularBarChart`        | Category `xKey` and positive `valueKey`                                                                                                                               |
| `PointMap`                                  | `latitudeKey`, `longitudeKey`, optional name `xKey` and measure `valueKey`                                                                                            |
| `ChoroplethMap`                             | Two-letter ISO country code `xKey` and numeric `valueKey`                                                                                                             |
| `FlowMap`                                   | Origin and destination coordinate columns using `latitudeKey`, `longitudeKey`, `destinationLatitudeKey`, and `destinationLongitudeKey`. Name and measure are optional |

Geographic types use a bundled world map. Where a type combines repeated
categories or pairs, `aggregation` chooses the sum or mean.

Bar, stacked bar, line, area, pie and donut charts can group dates in `xKey`
with `datePeriod: 'day' | 'week' | 'month'`. Dates are bucketed in UTC, and
weeks start on Monday. Use ISO dates such as `2026-01-05` or ISO timestamps.
Invalid dates are excluded. The default `datePeriod: 'none'` uses the
categories as provided.

Set `countRows: true` to count rows in each category or period without
mapping a numeric column. On Cartesian charts, `groupKey` gives each group
its own count.
Period charts that use numeric values support both sum and mean.

All charts accept a `filters` array. Each filter has a `column`, `operation`,
and `value`. A schema can bind `value` to a live form field, for example:

```json
{
  "filters": [
    {
      "column": "status",
      "operation": "matches",
      "value": "{{ $form.getValuesIn([\"status\"]) }}"
    },
    {
      "column": "ordered",
      "operation": "dateRange",
      "value": "{{ $form.getValuesIn([\"period\"]) }}"
    }
  ]
}
```

`matches` compares a string, number or boolean by value and type. An array
matches any selected value. `dateRange` requires two dates and includes both
days in UTC. Empty selections and incomplete or invalid ranges are inactive.
Active filters must all match. The filtered rows feed the plot and data
table before aggregation. Filtering leaves the source rows intact.

## Select chart families

Use named components or the `ChartMaterials` registry from each entry.

```ts
import { ChartMaterials as classic } from '@formivue-design/charts-runtime/classic'
import { ChartMaterials as maps } from '@formivue-design/charts-runtime/maps'

const components = { ...classic, ...maps }
```

- `/classic` includes 16 charts, including Sankey and Chord.
- `/network` provides NetworkGraph. Only `graphLayout: 'elk'` requests ELK.
  The default layout is circular.
- `/maps` provides PointMap, ChoroplethMap and FlowMap. Rendering a map
  loads the TopoJSON renderer and world geometry. Country validation uses
  a list of IDs extracted at build time.
- `/shared` provides the locale and mapping utilities.

The root registry keeps all 20 components. Subpaths limit bundled code.
Unovis still installs ELK, Leaflet and MapLibre as dependencies. Hosts
using only advanced controls can omit both chart packages and Unovis.

## Additional entry points

- `@formivue-design/charts-runtime/data-contract` — Validate row data and column mappings.
- `@formivue-design/charts-runtime/classic` — Load standard charts such as bars, lines and areas.
- `@formivue-design/charts-runtime/network` — Load graph layouts and network charts.
- `@formivue-design/charts-runtime/maps` — Load geographic charts.
- `@formivue-design/charts-runtime/shared` — Access utilities shared by chart families.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/charts-runtime) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/charts-runtime) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
