# @formivue-design/shadcn-advanced-designer

Extend the Vue designer with advanced input, display, navigation and layout materials. Choose individual families to match the controls available in the renderer.

## Installation

```sh
npm install @formivue-design/shadcn-advanced-designer vue@^3.5.0
```

The example imports `@formivue-design/formivue-transformer` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/formivue-transformer
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Formivue dependencies** (installed by npm) — `@formivue-design/core`, `@formivue-design/data-schema-advanced`, `@formivue-design/formivue-vue`, `@formivue-design/shadcn-advanced-runtime`, `@formivue-design/vue`, `@formivue/json-schema`, `@formivue/reactive-vue`.
- **Third-party dependencies** (installed by npm) — `@lucide/vue`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/shadcn-advanced-designer/dist';
```

## Select component families

The [runtime family list](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#select-component-families)
also applies to this package. For one family, pass its `advancedExtension`
to `createExtensionRegistry`. For several families, compose one extension
so that palette groups and document contracts are registered once.

```ts
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
import {
  advancedFamily as inputs,
  createAdvancedExtension,
} from '@formivue-design/shadcn-advanced-designer/inputs'
import { advancedFamily as flow } from '@formivue-design/shadcn-advanced-designer/flow'

const registry = createExtensionRegistry([
  createAdvancedExtension(inputs, flow),
])
```

Use `registry.components` for the canvas, `registry.palette` for the resource
groups, `registry.materials` for preview and `registry.documentContracts` for
compilation. The extension includes only the selected keys and keeps the
original palette order. Duplicate components are rejected.

Each entry also provides `AdvancedDesignerComponents`, `AdvancedSchemas`
and `AdvancedLocales`. The `/rich-text` entry exposes the static RichText
binding used by the [Tiptap extension](https://github.com/stefapi/formivue-design/blob/main/design/rich-text-designer/README.md).
Use one binding for this component in a given registry.

## Complete registry

Add `AdvancedDesignerComponents` to the `ComponentTreeWidget` registry and
iterate the `selection`, `inputs`, `displays`, `indicators`, `journeys` and
`layouts` groups from `AdvancedSources` with
`ResourceWidget`. Use `AdvancedMaterials` from
`@formivue-design/shadcn-advanced-runtime` with the preview registry.
Register the [advanced document contracts](https://github.com/stefapi/formivue-design/blob/main/design/data-schema-advanced/README.md)
for data model generation and document compilation.

The package follows the standard materials source layout. Each material defines
its behavior and palette source under `src/components`. Its property schema
and translations live under `src/schemas` and `src/locales` and are available as
`AdvancedSchemas` and `AdvancedLocales`.

For Questionnaire and Stepper, add a step from the canvas and give it a
stable **Name** in the property panel. Branches use these names as targets.
For layout components with panels or slides, add children to the corresponding
panel or slide on the canvas. All panels are visible while editing.

The [designer playground](https://github.com/stefapi/formivue-design/tree/main/examples/designer-playground) demonstrates
these registrations. From the repository root, run `pnpm start:playground` and select **Advanced**.
Include the designer package's `dist` in the app's Tailwind source list.

### Transfer inputs

Drag **Tree Transfer** or **Table Transfer** from Selection. Open the
field's data source to edit the sample options. Give every option a unique
`value` and a `label`. For Tree Transfer, add children to group options.
For Table Transfer, add attributes such as `service` to each option, then set
Columns (JSON) to `[{"key":"label","title":"Contact"},{"key":"service","title":"Service"}]`.
Set Rows per page independently of the number of selected values.

The source and target titles, search hint, empty message and button text
are configurable. See the [runtime value contract](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#transfer-inputs).

### Summary and workflow displays

In Data, add **Summary** (`Descriptions`) after the fields it
summarizes. Check the fields to include and choose the maximum number of
columns (1–4), borders and missing-value text. The canvas shows the selected
paths. Preview resolves the current labels and values.

**Timeline** follows the workflow by default. Start a simulation in Preview
to see its events. Turn off **Follow workflow** to edit an array of events
with a title and optional date, description and status.

**Result** starts with a configurable success message. Select another
status for a static result or enable **Follow workflow** to derive its
heading and icon from the simulation. The message remains configurable.

### Range, date and color inputs

Find Range slider in **Advanced inputs** and Multiple dates and Color picker in **Selection**.
Enter marks as a JSON list of numbers, unavailable days as ISO date strings
and palette entries as HEX strings. Set the range field's default to a
numeric array with one entry per handle. See the [schema examples](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#range-date-and-color-inputs).

### Assisted text entry

Choose **AutoComplete** or **Mentions** in Advanced inputs. Edit the field's
data source to supply local options. For Mentions, add a `prefix` attribute
to each option that should appear only for a specific trigger. See the
[examples and loader contract](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#autocomplete-and-mentions).

In the playground, give the field a name and create an **Options** connector
targeting that field. Map the response array, label and value. Enable
**Remote suggestions** on the field and select the connector. To try the
local fixture, use GET `/formivue-cities.json` with array path `cities`,
label `name`, value `id` and no parameters. Preview filters this list locally.

For server-side search, bind a request parameter to the target field itself.
During suggestion lookup that parameter receives just the search fragment.
A fixed parameter with the literal value `$prefix` receives the active trigger.
Other field parameters retain their normal mapping. Automatic external
requests ask for approval in the current preview. Manual connector actions
still read the full configured field values.

### Statistic, Progress and QRCode

In Indicators, choose **Fixed value** or select a scalar field under
**Source**. The canvas previews field defaults. Preview follows live edits.
Repeated rows, passwords and one-time codes are excluded from the selector.

- **Statistic** formats a number, currency or percentage with optional units.
- **Progress** compares a value to a fixed goal or another field. Choose a bar
  or a circle and optionally show the actual amounts.
- **QRCode** generates a local SVG. Set its size and error correction level.
  Only use content intended to be shared with anyone scanning the code.

### Calendar, Tour and DataTable

In Data, edit Calendar events as a JSON list of dates and
titles. Use the optional status to indicate available or busy periods.
Tour in Journeys accepts ordered steps with a title, optional description and optional
field path. Check field placement in Preview.

For DataTable, enable multiple sorting in settings. In the column editor,
set `filterable` for text filters, `fixed` to left or right for pinned
columns and `detail` for values shown when expanding a row.
See the [example schemas](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#calendar-tour-and-datatable).

### Matrix and MatrixTable

Choose either control from **Advanced inputs**. Edit Rows and Columns in
the Data section using JSON arrays. Keep each `id` stable when changing the
display order or translating a `label`. The two axes are separate namespaces.
Enable multiple answers per row in Matrix, or configure the column types and
the paste and import switches in MatrixTable. Both are object fields that
manage their own cells. See the [runtime examples](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#matrix-and-matrixtable).

### Handwritten signature

Add **Signature** from **Advanced inputs**. Set the ink color using a
six-digit hex value and choose a stroke width from 1 to 12. The panel
also controls typing, image import, PNG download, language and locking.
Use preview to test confirmation and reset. See the [runtime field
example](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#signature) for the value format.

### Rich text

Add **Rich text** from **Advanced inputs**. Set the placeholder, minimum
height, toolbar visibility, character count, character limit and language.
The canvas shows a static preview. Register [rich-text-designer](https://github.com/stefapi/formivue-design/tree/main/design/rich-text-designer)
for the dedicated property section and [rich-text-runtime](https://github.com/stefapi/formivue-design/tree/main/design/rich-text-runtime)
for Tiptap editing in preview mode. See the [runtime example](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#richtext)
for the HTML storage format and filtering rules.

### Images and files

Choose **Images and files** from **Advanced inputs**. Set accepted types,
file count, per-file size in MiB, gallery and ordering options. Enable
cropping to choose an optional width-to-height ratio. Use preview for local
review and confirmation. Configure the upload URL only for a trusted form.
See [MediaUpload](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#mediaupload) for the value
format and upload behavior.

### Address and location

Choose **Address and location** in **Advanced inputs**. Configure the
provider ID, minimum query length, delay and result limit in Data. The
second line, region and coordinates can be hidden. The location button
is optional and disabled by default. The canvas makes no requests.
See [provider registration](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md#address-and-location).


## Multilingual table headers

DataTable and TableTransfer support nested column groups with `title` and
`children`. In a multilingual form, open **Translate columns** below the
columns editor or in **Translations**. Leaf keys and source titles are
preserved. The matrix applies all changed titles in one operation.

## Action groups

Register `advancedExtension` from `@formivue-design/shadcn-advanced-designer/actions` alongside the standard designer materials. Drag Button, Submit or Reset into ButtonGroup or DropdownButton. The canvas keeps the dropdown expanded so each command remains selectable. ActionBar accepts individual buttons and both group types. Set the label and alignment on the container, then edit each button independently. Moving a button preserves its own `x-actions` and translations.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/shadcn-advanced-designer) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/shadcn-advanced-designer) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
