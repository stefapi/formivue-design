# Formivue designer playground

From the repository root, install the locked dependencies and start the
playground. Each launch rebuilds its workspace dependencies before Vite starts.

```bash
pnpm install --frozen-lockfile
pnpm start:playground
```

| View                          | URL                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------- |
| Standard designer             | [Open the playground](http://127.0.0.1:3004/)                                 |
| Advanced controls and layouts | [Open Advanced mode](http://127.0.0.1:3004/?mode=advanced)                    |
| Advanced controls and charts  | [Open Advanced + charts](http://127.0.0.1:3004/?mode=charts)                  |
| Data model and variants       | [Open the variants demo](http://127.0.0.1:3004/?demo=variants)                |
| Tree and JSON                 | [Open the order demo](http://127.0.0.1:3004/?demo=structures&bundle=business) |
| Live document updates         | [Open the live documents demo](http://127.0.0.1:3004/?mode=live-documents)    |

The toolbar switches between separate browser-local workspaces. Projects
saved in Advanced mode before the split are available under **Advanced + charts**.
The variants demo also supports `?mode=advanced&demo=variants` and
`?mode=charts&demo=variants`.

Open **Studio menu → Guided examples** to start a workshop in a new tab.
Choose the travel request, translation workshop, six-button exercise or
approval demo for business features. Fixed Light and Standard builds offer
the model and order exercises without business editors.

In **Live demo**, each JSON tab identifies the role of the file. A dot
marks pending edits. **Discard this draft** restores the selected file
from the live session. Download uses the live version. Applying checks the
three documents together.

## Tree and JSON

Try the [approval demo](http://127.0.0.1:3004/?demo=approval&bundle=business) in Business or Full. Start the workflow in Preview, resume at manager approval and approve. The local confirmation POST combines the first receipt, reviewer, requester, locale and amount. Try a zero amount in the simulator for manual review.

Open `?demo=structures` with `bundle=light`, `standard`, `business` or `full`.
Each profile keeps its own order workspace. Search for `delivery` in the
schema, insert the missing `express` example in test data and reorder
`parcels`. Full offers Monaco on demand.

Business and Full add three POST connectors. In the connector panel, enter
`ACME-01` and `40` for `account` and `amount`. Compare JSON, URL-encoded and
multipart results. The playground simulates POSTs to `/__formivue_demo__/order`
and `/__formivue_demo__/confirm` in the connector panel and form preview. Other URLs can make
real requests. See the [English](../../manager/vue/docs/guide/structure-editor.md)
and [French](../../manager/vue/docs/fr/guide/structure-editor.md) walkthroughs.

## Save and export

**Save** stores the active canvas in this browser. **Export canvas** downloads
`formivue-schema.json` with the current `form` and `schema`, including unsaved edits.
Use this file with the [standard renderer](../../design/formivue-runtime/README.md)
and any extensions required by your components. Use the data model's project
archive to transfer rules, workflow definitions, scenarios and document drafts.

In Business and Full, open **Project JSON files → Business** to edit
`rules.json`, `connectors.json`, `workflow.json`, `ruleScenarios.json` and `ruleBindings.json`. **Apply JSON** validates the
definition and updates its visual editor. **Apply** in the visual editor updates
the project JSON. For scenarios, choose **Save scenario** in **Simulator**, then **Apply**.
In `ruleBindings.json`, keep each ID and edit its path to redirect rule references
to another canvas field. Applying resolves the new field ID. Editing rules and
renaming fields on the canvas also update this file.
Unapplied business drafts stay in memory until a page reload or
project import. **Download project** includes applied business definitions.

Open **Form.vue** to edit the schema fields inside `<template>` and the
`layoutProps` JSON object in `<script setup>`. Use static bindings such as
`:required="true"`. **Apply .vue** synchronizes the canvas and TSX.
Each format keeps a separate draft and checks for concurrent canvas edits.
**Download Form.vue** exports the synchronized component.

In **Vue TSX**, edit the generated `FormLayout` and its schema field tags.
**Apply TSX** updates the canvas. Edits on the canvas regenerate `Form.tsx`.
Keep the `key` when moving or renaming a field. Omit it on a new field and
supply a unique `name`. Use static strings, booleans and JSON values in braces.
The editor rejects changes to the wrapper, imports and arbitrary JavaScript.
Invalid or conflicting drafts stay in memory until discarded or reloaded.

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
Leave **Include sample data** off to insert the original template. Turn
it on to use the localized catalog example. Trial input stays in the dialog.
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

### Testing a connector

Under **HTTP headers**, add Bearer, Basic, X-API-Key or a custom secret
with an optional prefix. Basic takes a Base64 payload. Public header values
are saved with the document. Session secrets stay in memory and must be
entered again after a reload or project import.

For POST, choose **Visual JSON** to start with the existing parameters.
Try adding a `budget` object with a `montant` property bound to the
`amount` field and a `devise` text property set to `EUR`. Add an array
and use the arrows to reorder its items. Switch modes to compare both
drafts before applying. Only the active mode is saved. Resolve any errors
shown beside the affected rows before testing or applying.

Switch to **JSON source** to edit the same body as text. For example,
paste `{"budget":{"montant":"{{amount}}","devise":"EUR"}}`. Type `{{` for
path suggestions or use **+ Variable**. Choose **Format** to indent the
JSON, then return to **Visual JSON** to see the amount field binding.
The optional **Monaco** button loads the code editor on demand when the
active profile provides it. Both editors report errors before sending.

With an ArrayTable in the form, choose **Map list** in **Visual JSON**.
Choose the array as the source, then define **Each row** using **Row field**,
**Formula** and **Condition**. Add an alternative value or omit a row
when the condition is false. Supply a JSON array in the list test input.
The **Lists, formulas and conditions** guide shows the equivalent source syntax.

For other POST formats, choose **Text**, **XML**, **URL-encoded** or
**Multipart** under **Other formats**. To send a file, add an Upload,
Upload.Dragger or MediaUpload field to the canvas. Leave its own upload
action empty for a local selection. Bind it using **+ Add file** in a
multipart connector. The panel accepts temporary sample files. At runtime,
select files in the form. Save the canvas and the connector configuration.
Local files are excluded from project JSON and must be reselected after reload.

Choose **Preview** in the connector panel to inspect the resolved request
and body locally. **Test** sends a real request and opens **Response** with
the status, duration and JSON diagnostics. Session credentials and common
sensitive properties are masked in the report. Use synthetic data for tests.
Switch tabs without sending again, then select a scalar JSON path or an
array and its label and value paths. **Apply** keeps the configuration and
makes session credentials available to preview, suggestions and workflows.
In **Preview**, **Test** reads the live fields and shows the JSON. **Run**
also updates the target. Both **Test** and **Run** send a request. POST may change
server data. Cross-origin APIs must allow the origin and configured headers.

### Travel request example

Open **Business example** or [launch the travel request](http://127.0.0.1:3004/?demo=business).
The example stores its canvas, project and simulations separately in each
designer mode. Use **Version to preview** to compare Madrid (€720, draft €1,440) and Paris
(€380, draft €840) without applying either draft. Choose **Designer** to
return to the current canvas. The preview starts there after a reload.
Append `&legacy=7` for the earlier shared layout, `&legacy=6` for the
button example without variants or `&legacy=5` for the exercise without
buttons. Versions 1 through 4 also keep their own saves. Expand **Travel request · Test guide** above the canvas.

Open **Preview** and choose **English**, **Français** or **Español** under
**Form language**. Edit the traveller and change the hotel quantity to 3
before switching. The estimate stays at €345. The form reads its labels
from the project’s `x-i18n` entries. The designer and workflow keep the
playground language.

Use **Explore reactions** to select a field on the canvas. In Business or Full,
open **Conditions → Visual editor** with the default developer settings.
Enable automatic loading for **Local offices** and switch from Lyon to Madrid.
The office resets and a Madrid contact becomes required. Change two hotel
nights to three to raise estimated expenses from €250 to €345 independently
of the budget. The [reaction guide](../../manager/vue/docs/guide/reactions.md)
includes a sample for offline replay.

1. In **Preview**, choose Paris and Flight to require a reason. Switch back to
   Train and adjust the advance rate. The budget must be between €1 and €10,000.
   The linked indicators show the advance, difference from policy and advance share.
2. Select Madrid to show the contact field. Run **Travel quote**. The GET
   request includes destination and transport. The local fixture always returns
   €720. Justification is mandatory from €500. Run **Destinations** to refresh
   the options or **Travel policy** to reload the €1,200 limit.
3. Enter a justification and start the workflow. Approve as Manager to reach
   Finance. Reopen **Preview** and resume the instance to inspect its history.
   Return it for changes and try €499 to finish with Manager approval alone.
4. Try €1,500. From €1,000, Finance approval triggers a policy lookup and a
   rule that computes the difference. Director review is required above the
   limit or if either automatic step fails. At exactly €1,200 the check passes.
5. In **Simulator**, replay all four scenarios. Open **Workflow** to inspect
   transitions and test other inputs. New workflows open as graphs. Existing
   sequential workflows can be converted with **Edit as graph**.

6. In Business or Full, approve €720 twice. Inspect the reservation, XML ticket,
   accounting entry and message. Try €999 to route a booking conflict to the
   travel desk. The workflow simulator starts with an editable Madrid request.
7. In **Connectors**, open **Reserve trip**. Preview the JSON with its prefilled
   samples, change the list of services or destination, and test the response.
   Compare the mapped booking reference with the XML, URL-encoded and text steps.
8. Select a local file in Preview and run **Submit receipts**. The multipart
   connector uses temporary demonstration credentials. The file stays local.
   Upload again after reloading to repeat the test.

The three GET requests use local JSON fixtures. The five POST routes under
`/__formivue_demo__/travel/` are simulated in the playground. Changing a URL
can send a real request. No external API or personal credentials are needed. **Exit example** returns to the regular designer.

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

## Translation workshop

Open the [travel translation workshop](http://127.0.0.1:3004/?demo=business&bundle=business&translations=1).
It saves a separate local project. Use the guide to inspect a French title
inherited from the data model, translate the Spanish train option without
changing `rail`, reveal a hidden hint and review a filtered CSV import.
See the [English](../../manager/vue/docs/guide/document-languages.md#translation-workshop)
and [French](../../manager/vue/docs/fr/guide/document-languages.md#atelier-de-traduction) walkthroughs.

## Preview language

Select the root Form and open **General → Languages** in the properties
panel. Add language tags, reorder the list and choose the default and optional
fallback. **Apply** updates the canvas, `ui.json` and the preview together.

With two or more languages, select a component and use the translation
icon next to a text setting, or expand **Translations** in the properties
panel. Use **Inherit** to remove a local override and **Hide** to explicitly
display an empty string. The data schema keeps its original translations.

You can also set `i18n` at the root of `ui.json` and use **Apply to preview**.

```json
{
  "i18n": {
    "locales": ["pt-BR", "de", "en-GB"],
    "defaultLocale": "de",
    "fallbackLocale": "en-GB"
  }
}
```

**Preview** and **Data model → Test data** offer the languages in the declared
order. Two to four languages appear as buttons. Five or more use a dropdown.
Single-language forms have no picker. The choice affects the preview only.
It keeps edits in place and leaves the designer language and source JSON
unchanged. See the [complete example](../multilingual/ui.json).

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
