# Formivue designer playground

From the repository root, install the locked dependencies and start the
playground. Each launch rebuilds its workspace dependencies before Vite starts.

```bash
pnpm install --frozen-lockfile
pnpm start:playground
```

| View                          | URL                                                                        |
| ----------------------------- | -------------------------------------------------------------------------- |
| Standard designer             | [Open the playground](http://127.0.0.1:3004/)                              |
| Advanced controls and layouts | [Open Advanced mode](http://127.0.0.1:3004/?mode=advanced)                 |
| Advanced controls and charts  | [Open Advanced + charts](http://127.0.0.1:3004/?mode=charts)               |
| Data model and variants       | [Open the variants demo](http://127.0.0.1:3004/?demo=variants)             |
| Live document updates         | [Open the live documents demo](http://127.0.0.1:3004/?mode=live-documents) |

The toolbar switches between separate browser-local workspaces. Projects
saved in Advanced mode before the split are available under **Advanced + charts**.
The variants demo also supports `?mode=advanced&demo=variants` and
`?mode=charts&demo=variants`.

## Save and export

**Save** stores the active canvas in this browser. **Export JSON** downloads
`formivue-schema.json` with the current `form` and `schema`, including unsaved edits.
Use this file with the [standard renderer](../../design/formivue-runtime/README.md)
and any extensions required by your components. Use the data model's project
archive to transfer rules, workflow definitions, scenarios and document drafts.

## Project templates

Open **Templates** in the toolbar. Each card previews fictional data and
opens a separate workspace in a new tab. Reopening a sample restores its
saved changes. **Exit example** returns to the regular workspace.

| Project                                                | Required field    | Condition                |
| ------------------------------------------------------ | ----------------- | ------------------------ |
| [Leave request](http://127.0.0.1:3004/?demo=leave)     | Substitute        | At least 5 working days  |
| [Expense report](http://127.0.0.1:3004/?demo=expenses) | Justification     | At least €100            |
| [Quality audit](http://127.0.0.1:3004/?demo=audit)     | Corrective action | At least 1 nonconformity |

In Preview, change the numeric field to test the rule. In the Simulator,
choose **Replay all** to check both transitions. Fixed Light and Standard
builds support preview but omit the simulator. The interactive playground
opens templates in Business when switching from Light or Standard.

## Extension profiles

Open the studio menu and use **Extension profile** to save the current canvas and
reopen the same workspace with a different set of extensions. These links
all target the default workspace.

| Profile                                            | Available materials                                                  | Business tools                 | Code editor |
| -------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------ | ----------- |
| [Light](http://127.0.0.1:3004/?bundle=light)       | Standard Formivue materials                                          | Hidden                         | Text        |
| [Standard](http://127.0.0.1:3004/?bundle=standard) | Light plus selection, inputs, display, data and navigation           | Hidden                         | Text        |
| [Business](http://127.0.0.1:3004/?bundle=business) | Standard plus flow, signature, media, location and editable RichText | Rules, connectors and workflow | Text        |
| [Full](http://127.0.0.1:3004/?bundle=full)         | Business plus all 20 charts                                          | Rules, connectors and workflow | Monaco      |

The [profile resolver](./src/profiles.ts) keeps three choices independent.

- `mode` selects the saved workspace. Changing mode returns to its historical
  defaults. **Mode defaults** removes `bundle` and keeps the current workspace.
- `bundle` selects the extensions loaded by the [host](./src/load-profile.ts).
  With no explicit bundle, existing URLs retain their previous behavior.
  Full requires the complete chart build. Other builds hide Full and show
  a message when an explicit Full link falls back to Business.
- `profile` controls settings visibility. For example,
  `?mode=advanced&bundle=standard&profile=business` opens the Advanced
  workspace with five advanced families and the business settings panel.

Profiles do not grant permissions. Existing rules can still run in preview.
The sidebar hides business editors and workflow simulation in Light and
Standard. Project definitions and simulation storage keep their existing keys.
The profile selector controls runtime imports. The regular distribution still
contains the optional chunks and Monaco assets.

### Fixed profile builds

From the repository root, build and preview one distribution:

```sh
pnpm --filter @formivue-design/designer-playground-example run build:profile:standard
node scripts/size-check.mjs standard
pnpm --filter @formivue-design/designer-playground-example exec vite preview --outDir profiles/standard/dist --port 3004
```

Build workspace dependencies first with `pnpm build`. Each distribution in
`profiles/<profile>/dist` locks the toolbar and ignores the `bundle` query
parameter. Use the regular playground to switch profiles interactively.
Run `pnpm build:profiles` and `pnpm size:profiles` to check all four
distributions. See [size budgets](../../DEVELOPMENT.md#size-budgets) for
the isolated CI install and dependency checks.

### Reopen an older form

Use [Full in the original chart workspace](http://127.0.0.1:3004/?mode=charts&bundle=full)
for forms saved in Advanced before the chart split. Keep any existing
`charts` and `demo` parameters when changing profiles. The canvas displays
unavailable components by name and retains their properties and children.
Preview lists missing components and decorators, so an incomplete form
cannot submit a workflow. Select a profile containing those materials to
render the form again. Project imports and document compilation still
require matching contracts. A failed canvas restore disables automatic
saving on navigation. An explicit Save replaces the stored canvas.

To integrate the same choices, start with the standard runtime registry.
Use the [Standard composition](./src/standard-extensions.ts) to add selected
[families](../../design/shadcn-advanced-designer/README.md#select-component-families),
or the [complete composition](./src/extensions.ts) for Business. Full adds
the [chart extension](./src/chart-features.ts) and installs the
[code editor](../../design/code-editor/README.md). Keep extension names and
behavior in the host. Existing JSON documents need no profile property.

## Advanced controls without Unovis

In a fresh checkout, use the filtered install and build from the repository root.
These commands select the playground and its dependencies and exclude the
three chart packages. A full monorepo install still includes Unovis for
the chart gallery and integration tests.

```bash
pnpm install:advanced
pnpm build:advanced
pnpm --filter @formivue-design/designer-playground-example exec vite preview --outDir advanced/dist --port 3004
```

Open [Advanced](http://127.0.0.1:3004/?mode=advanced).
The static output is in `examples/designer-playground/advanced/dist`.
The build excludes the chart and live sales routes even when the optional
packages are already installed. Links to those modes open Advanced instead.
The regular `dist` directory remains available for the full build.

In an application, register the advanced materials and
`advancedDocumentContracts` independently. Only hosts that enable charts
need [chartExtension](../../design/charts-designer/README.md). See the
[registry composition](./src/extensions.ts) and [route loaders](./src/chart-features.ts).

## Component palette

In design mode, choose **+ Insert** or press Ctrl+K (⌘K on macOS) outside
a text field. Search, move through the results with ↑ and ↓ and press Enter
to append the selected component. Escape cancels the search. On a phone,
use the **+** button beside Save.

On desktop, **Expand workspace** hides both side panels. Use the same
button or Escape to bring them back. Quick insert also works in this view.

Search by component name, category or synonyms in English, French and Spanish.
Search ignores case and accents and opens matching groups, including charts.
Try `piece jointe` for Upload or `camembert` for PieChart in Advanced + charts.
In the sidebar search box, press ↓ to focus the first tile or Enter to
insert a single remaining match.

Use the star to save a favorite. The eye opens a separate sample form.
Insert adds the original template to the end of the canvas and selects it.
Double-click a tile or focus it and press Enter. Advanced controls and charts
also support single-click insertion. Drag a tile to choose a specific location.

Favorites and the eight most recently inserted component types are shared
between modes in this browser. Each mode shows only available components.
The lists store component identifiers, never entered values. When browser
storage is blocked, the lists remain available while the palette is mounted.

## Properties panel

Select a component to see its settings grouped under General, Data,
Appearance, Validation and Conditions. For example, a TreeSelect offers its
options under Data and its selection limit under Validation. Enable multiple
selection to reveal the related controls. Collapse sections to keep only
the relevant settings in view.

In Advanced + charts, select a chart to see Axes and series. This section comes
from the chart module through the [settings extension API](../../design/vue-settings-form/README.md#module-integration).

## Business tools

In the Business and Full profiles, find **Business** below the design tabs
on the left. On small screens, open **Components** to reveal this sidebar.
Badges count rules, connectors and workflow steps. **Rules** opens the rule editor. **Simulator** opens the debugger
directly to test the current form and replay scenarios. **Connectors** configures
REST requests and field mappings. **Workflow** opens the approval editor,
where you can simulate decisions and save or resume an instance.

### Travel request example

Open **Business example** or [launch the travel request](http://127.0.0.1:3004/?demo=business).
The example has its own saved canvas, project and workflow simulations in each
designer mode. Expand **Travel request · Test guide** above the canvas.

1. Inspect both GET mappings in **Connectors**. In **Preview**, choose Madrid to show
   the contact field. Lyon, Madrid and Paris are available immediately. Run
   **Destinations** to refresh the list from the local JSON file.
2. Run **Travel quote** to replace the €320 budget with €720. Justification
   becomes required at €500. Check the two conditions in **Rules**.
3. Open **Simulator** and choose **Replay all**. One scenario moves from €320
   to €500 and back to €499. The other checks a €720 trip to Madrid.
4. In **Preview**, enter a justification for €720 and choose **Start workflow**.
   Approve as manager. The designer saves the submitted values, comment and
   decision history automatically. Reopen **Preview**, select that instance
   and click **Resume** to restore the form and continue at Finance. Return
   the request, change the budget to €499 and resubmit for manager review only.

To try a loop, open **Workflow** and choose **Edit as graph**. Select Finance,
choose **Connect to…** and select Manager. On the new link, choose **Return
for changes** and leave the pass limit at one. With a €720 request, Finance
can now send the request to Manager once before a subsequent return sends
it back to the requester. Test the draft before applying it.

To automate the quote, select **Start** in the graph and add **REST connector**.
Choose **Travel quote**, then add **Business rule** and choose **Justify
expenses from €500**. Apply the graph. In **Preview**, enter a justification
and start the workflow. The quote sets the budget to €720 before manager
review. Approve to reach Finance. Resume the save to inspect both automatic
outcomes without repeating the request. The playground asks for confirmation
before sending workflow requests outside the two local GET fixtures.

Both GET requests use static JSON served by the playground. No credentials or
external API are needed. **Exit example** returns to the regular designer.

## Data model workflow

1. Open **Data model** from the left toolbar, or from the panel navigation
   on a small screen. **Generate from canvas** derives a schema from the
   current form.
2. Create or duplicate a variant in **Project and variants**. Edit field
   settings in **Schema** and values in **Test data**. Drafts are saved
   locally. **Apply to preview** validates and applies the selected draft.
3. Run **Generate from canvas** again after changing the canvas. Review its
   additions, renames, removals and type changes for each variant before
   applying reconciliation.
4. Open **JSON documents** to edit or transfer `ui.json`,
   `data.schema.json` and `data.json`. Use **Export project** to transfer
   the canvas, variants, drafts and reconciliation together as
   `formivue.project.json`. **Import project** shows the archive for
   confirmation before replacing the open project.

## Rendering and imports

The designer uses [standard canvas materials](../../design/formivue-vue/README.md)
and renders schema previews with the bindings from
[`formivue-runtime`](../../design/formivue-runtime/README.md). Advanced mode
adds advanced controls. Advanced + charts also registers chart materials,
property editors and document contracts. The
[`data-model` package](../../design/data-model/README.md) owns the model
panel, draft and archive handling. The playground supplies storage and
connects the panel to the canvas and preview.

Imports use restricted rendering by default. Use declarative document
bindings for data-driven properties. The studio menu’s **Enable trusted
JavaScript** action asks for confirmation and lasts until the next reload.
Use it only for trusted documents with JavaScript reactions or expressions.
See the [document import policy](../../design/formivue-transformer/README.md#separate-ui-schema-and-data-documents).

### Settings profiles

Open `?profile=business`, `?profile=advanced` or `?profile=developer` (default).
Combine the profile with optional materials using `?mode=advanced&profile=business`.
The profile changes the settings panel only. All three views share the same
saved document and confer no permissions.

### Canvas editing

Select a field and open the pencil in its toolbar. Enter applies a text label
and Escape cancels. Existing expression labels remain read-only. The same
popover lists related project rules, reaction counts, connector names,
missing suggestion sources and issues from the applied preview document.

Tab to a side handle and use the arrow keys along its axis. Enter or Space
activates the step indicated by the handle. Grid columns span 1 to 12 units.

### Matrix inputs

In Advanced mode, add **Matrix Table** from **Advanced inputs** and open the
preview. Import [matrix-table.csv](./public/matrix-table.csv) with the default
columns. The file lists row B first to demonstrate that IDs determine which
row receives each value. The [runtime guide](../../design/shadcn-advanced-runtime/README.md#matrix-and-matrixtable)
describes the cell types, required answers and paste behavior.

### Address lookup

In Advanced mode add **Address and location**, open preview and enter
`Lilas` in the street field. The default provider searches three illustrative
local addresses. Try `Ecoles` to check accent matching and the leading zero
in the postal code. No network request or device location is needed.

### Chart profiles

Open `?mode=charts&charts=classic` for the 16 classic charts. Change
`charts` to `network` or `maps` to add the corresponding family to that set.
Each profile has separate saved projects. Omit `charts` for the full palette
and existing projects. The URL selects modules at runtime. Use
`pnpm size:charts` from the workspace root after building packages to produce
three distributions under `charts-{classic,network,maps}/dist` with unused
families excluded.
