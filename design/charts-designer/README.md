# @formivue-design/charts-designer

Add chart resources, canvas previews, data mappings and property editors to a Vue form designer. Choose classic, network or map charts separately.

## Installation

```sh
npm install @formivue-design/charts-designer vue@^3.5.0
```

The example imports `@formivue-design/formivue-transformer` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/formivue-transformer
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Formivue dependencies** (installed by npm) — `@formivue-design/charts-runtime`, `@formivue-design/core`, `@formivue-design/data-schema-charts`, `@formivue-design/formivue-transformer`, `@formivue-design/formivue-vue`, `@formivue-design/vue`, `@formivue-design/vue-settings-form`, `@formivue-design/vue-ui`, `@formivue/json-schema`, `@formivue/reactive-vue`.
- **Third-party dependencies** (installed by npm) — `@lucide/vue`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/charts-designer/dist';
```

## Quick start

Register the chart extension once and use its resources in the palette. The matching runtime family must be available when rendering exported forms.

```ts
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
import { chartExtension } from '@formivue-design/charts-designer'

const registry = createExtensionRegistry([chartExtension])
const charts = registry.materials
```

## Integration

For hosts using `createExtensionRegistry`, import `chartExtension` from
`@formivue-design/charts-designer` only when charts are enabled. It provides
the canvas, runtime materials, palette groups, property editors, sections
and chart document contracts together. Wrap the host in `ChartDesignerLocale`
to follow designer language changes. The [playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/main.ts)
loads this package on demand. Advanced controls work independently.

For manual registration, register `ChartDesignerComponents` with `ComponentTreeWidget`, add the groups
in `ChartSources` to `ResourceWidget`, and register `ChartSettingsComponents`
with `SettingsForm`. Pass `ChartSettingsSections` to its `sections` prop to
group axes, series and column mappings for the selected chart. Source rows
and filters remain in Data. The runtime preview uses `ChartMaterials` from
`@formivue-design/charts-runtime`.

Each chart has a material in `src/components`, a property schema in
`src/schemas`, and translated labels in `src/locales`. The component name
matches the key used in JSON. Add `@source` entries for both chart packages'
`dist` directories to your Tailwind entry.

Charts can use an ArrayTable, a JSON array, or an expression in trusted
schemas. Select the
component first, then map the columns shown in its properties. The canvas uses
ArrayTable default rows, and the preview uses runtime form values.

When an ArrayTable is selected as the data source, renaming the table or one
of its fields updates the linked charts. Column renames also update the keys
in the table's default rows. JSON exports contain the updated link and mapping.

Under **Form filters**, add a filter and choose a form field and an ArrayTable
column. Use a Select field for a status or a date range picker for a period.
Point multiple charts to the same field to update them together in preview or
at runtime. Multiple filters on a chart must all match. An empty selection or
an incomplete date range leaves that filter inactive. The canvas uses the
form field's initial value. The JSON export keeps the links, and the ArrayTable
retains all its rows.

Set a group column to create a series for each distinct group. Choose a numeric
value column and use **Sum** or **Mean** when several rows have the same
category and group. Clearing the group column restores the configured series.

Bar, line, and area charts share the same series mapping. For pie and donut
charts, pick a category column and a numeric value column. Sum or average
multiple rows in each category. Only positive values produce slices, and the
data table retains zero and negative values.

Use **Category order** to keep the source order or sort categories ascending
or descending. **Value format** applies decimal, euro, or percentage
formatting to the Y axis, tooltip, and data table. Choose the number of decimal
places for these formats. Percentages use ratios, so `0.25` displays as `25%`
when the number of decimal places is zero.

Additional graph types use the same data-source selector and show the column
settings for their mapping. For Sankey, choose a source, destination and numeric
measure. For Heatmap, choose a column category, a row category and a measure.
Timeline takes a lane and the start and end dates. Geographic charts take GPS
coordinates or ISO country codes, depending on the selected type.

## Select chart families

Each of `/classic`, `/network` and `/maps` exports a standalone
`chartExtension`. To combine families, register one extension as follows.

```ts
import {
  chartFamily as classic,
  createChartExtension,
} from '@formivue-design/charts-designer/classic'
import { chartFamily as network } from '@formivue-design/charts-designer/network'

const charts = createChartExtension(classic, network)
```

This shares the mapping editors and registers only the selected materials,
palette entries and document contracts. Import `ChartDesignerLocale` from
the same family entry. The root entry continues to register all 20 charts.
See the [runtime loading rules](https://github.com/stefapi/formivue-design/blob/main/design/charts-runtime/README.md#select-chart-families).

## Additional entry points

- `@formivue-design/charts-designer/classic` — Load standard charts such as bars, lines and areas.
- `@formivue-design/charts-designer/network` — Load graph layouts and network charts.
- `@formivue-design/charts-designer/maps` — Load geographic charts.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/charts-designer) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/charts-designer) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
