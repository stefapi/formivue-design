## Render data rows

`ChartMaterials` maps chart names to rendering components. Add the chosen family to the registry passed to `createSchemaField`. A chart consumes records from `rows`. For an empty chart, check array length first, then selected series keys and finally the applied filters.

`loadChartMappingDiagnostics` loads diagnostics for the chart name. Await it before checking configuration. Test a known small dataset with two categories and a missing value to distinguish column mapping issues from an empty result.

## Group dates

`isDatePeriod` accepts `day`, `week` and `month`. Treat `none` as ungrouped. `periodStart` returns the start of the period in UTC milliseconds or `undefined` for an invalid date. Weeks begin on Monday. A date-time without a zone is interpreted as UTC. An explicit offset can therefore change its grouping day.
