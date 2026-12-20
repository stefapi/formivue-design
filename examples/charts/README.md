# Formivue chart demo

From the repository root, run:

```bash
pnpm install --frozen-lockfile
pnpm start:charts
```

Open [the chart demo](http://127.0.0.1:3005/). The gallery shows the 20 charts grouped by family. Each chart includes a table of its plotted data.

Use the language picker to switch between English, French and Spanish. The preference is stored per origin. Switching languages keeps
the sales rows and the current chart settings.

Search the gallery by component name, translated title or description.
Search ignores case and accents and combines with the selected family.
Try `boite a moustaches` to find the box plot. Resetting the search keeps
the editable sales data. The demo uses the standard and chart runtimes.

The interactive sales example uses one Formivue form for an editable
`ArrayTable`, a bar chart by month and channel, and a donut chart by channel.
Choose a month and a status to filter both charts and their data tables. The
source rows stay visible and editable. With all statuses selected, the two
January web sales show the difference between sum and mean. Try editing,
adding, moving or removing a row with a filter active.

The table footer totals every channel across the complete source data.
With the original rows, the grand total is €2,390. Change the first sale
from €320 to €420 and verify that the total reaches €2,490. **Download
rows and filters** saves the current `sales` and `chartSettings` in
`sales.json`.

The [sales schema](./src/sales.ts) uses `SchemaField` with the standard and chart runtime materials. The [gallery](./src/gallery.ts) provides props for the named chart components.
