## Select chart families

`chartExtension` provides chart integration entries. To narrow the palette, import `chartFamily` from the `classic`, `network` or `maps` subpaths and pass selected families to `createChartExtension`. The factory rejects duplicate names. Avoid combining a family with a full extension that already contains it.

`ChartDesignerComponents` drives canvas rendering. `ChartSettingsComponents` and `ChartSettingsSections` populate the settings panel. If the chart appears but series settings are missing, check editor and section registration in the active profile.

## Verify bindings before publishing

For a `BarChart` of sales by region, prepare several rows with a text region and numeric amount. Configure the dimension and series using row keys. Change a data value and verify the exported rendering with the corresponding `@formivue-design/charts-runtime` registry.
