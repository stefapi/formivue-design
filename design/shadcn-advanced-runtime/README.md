# @formivue-design/shadcn-advanced-runtime

Render advanced Vue controls directly or register them for Formivue schemas. Import only the families you use. Charts and editable rich text have separate packages.

## Installation

```sh
npm install @formivue-design/shadcn-advanced-runtime vue@^3.5.0
```

The example imports `@formivue-design/formivue-runtime` and `@formivue/vue` directly. To run it, declare these packages in your application as well.

```sh
npm install @formivue-design/formivue-runtime @formivue/vue
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Formivue dependencies** (installed by npm) — `@formivue-design/vue-ui`, `@formivue/actions`, `@formivue/core`, `@formivue/flow`, `@formivue/json-schema`, `@formivue/reactive-vue`, `@formivue/vue`.
- **Third-party dependencies** (installed by npm) — `@lucide/vue`, `dompurify`, `reka-ui`, `uqr`.

## Usage

Vue components based on the [shadcn-vue catalog](https://www.shadcn-vue.com/docs/components)
and the Formivue renderer for advanced JSON schemas.

| Use         | Components                                                                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Form inputs | Address, Images and files, Rich Text, Signature, Matrix, MatrixTable, AutoComplete, Mentions, Combobox, Tags Input, Input OTP, Toggle Group, Tree Transfer, Table Transfer, Range Slider, Multi Date Picker, Color Picker |
| Displays    | Avatar, Badge, Hover Card, Data Table, Descriptions, Timeline, Result, Statistic, Progress, QRCode, Calendar, Tour                                                                                                        |
| Layout      | Carousel, Resizable, Scroll Area, Sheet, Drawer                                                                                                                                                                           |
| Actions     | ButtonGroup, DropdownButton, ActionBar                                                                                                                                                                                    |
| Form flows  | Questionnaire, Stepper                                                                                                                                                                                                    |

## Select component families

Each entry exports its named controls and an `AdvancedMaterials` registry.
Choose the same entries as the [designer](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-designer/README.md#select-component-families).

| Entry         | Components and schema children                                                                |
| ------------- | --------------------------------------------------------------------------------------------- |
| `/selection`  | Combobox, ToggleGroup, TreeTransfer, TableTransfer, MultiDatePicker, ColorPicker              |
| `/inputs`     | TagsInput, InputOTP, AutoComplete, Mentions, RangeSlider                                      |
| `/display`    | Avatar, Badge, HoverCard, Descriptions, Timeline, Result, Statistic, Progress, QRCode         |
| `/data`       | DataTable, Matrix, MatrixTable                                                                |
| `/actions`    | ButtonGroup, DropdownButton, ActionBar                                                        |
| `/navigation` | Calendar, Tour, Carousel, CarouselSlide, Resizable, ResizablePanel, ScrollArea, Sheet, Drawer |
| `/flow`       | Questionnaire, QuestionnaireStep, Stepper, StepperStep                                        |
| `/signature`  | Signature                                                                                     |
| `/media`      | MediaUpload                                                                                   |
| `/location`   | Address                                                                                       |

```ts
import { createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { AdvancedMaterials as flow } from '@formivue-design/shadcn-advanced-runtime/flow'
import { AdvancedMaterials as inputs } from '@formivue-design/shadcn-advanced-runtime/inputs'

const { SchemaField } = createSchemaField({
  components: { ...Materials, ...flow, ...inputs },
})
```

This example supports a Questionnaire containing AutoComplete. Its registry
includes the step wrapper. Add every family used by the nested fields of the
document. Get `AdvancedPreviewFrame` and the suggestion and workflow injection
keys from `/shared`. The `/location` entry exports `AddressProvidersKey`.

The nine families cover `AdvancedBaseMaterials`. The lightweight `/rich-text`
entry supplies the legacy RichText binding. Use the optional
[rich text runtime](https://github.com/stefapi/formivue-design/blob/main/design/rich-text-runtime/README.md) for Tiptap.
Subpaths control the code a host imports. They share the package's npm
dependencies and stylesheet setup.

## Complete registry

Use the named Vue components directly or add `AdvancedMaterials` to the
existing schema registry.

```ts
import { createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime'

const { SchemaField } = createSchemaField({
  components: { ...Materials, ...AdvancedMaterials },
})
```

Import the standard renderer's stylesheet and register the advanced sources
in your Tailwind 4 entry. The application supplies the shared theme tokens.

```css
@import 'tailwindcss';
@import '@formivue-design/formivue-runtime/styles.css';
@source '../node_modules/@formivue-design/shadcn-advanced-runtime/dist';
```

Add the [advanced document contracts](https://github.com/stefapi/formivue-design/blob/main/design/data-schema-advanced/README.md)
when compiling three-document forms that use these components.

Use `AdvancedPreviewFrame` around a size-constrained preview to keep advanced
menus and dialogs inside that preview. The frame supplies its own scroll area.

For a Questionnaire or Stepper schema, use void child fields named with stable
IDs and use `QuestionnaireStep` or `StepperStep` as their component. Each step
can contain regular form fields. Branches live in the step's component props.
For example, `[{ "path": "accountType", "equals": "personal", "next": "review" }]`
skips to the step named `review` when the form value matches.

Provide a callback through the Vue `complete` event or the `onSubmit`
component prop. A trusted schema can reference a callback via an expression
such as `{{submit}}` in the schema scope. The flow calls it after validating
the reachable steps and passes the entire form snapshot. A rejected promise
keeps the final step open so the action can be retried.

### Transfer inputs

Both inputs use `type: "array"`. Each option in `enum` has a unique string or
number `value`, a `label` and an optional `disabled` flag. The field stores the
identifiers on the selected side. Checking boxes stages a change until the
user presses Add or Remove. Values missing from the current data source
remain visible by identifier. The read-only summary resolves labels.

- `TreeTransfer` accepts recursive `children`. Branches select matching leaves
  in their panel. Disabled branches lock all descendants. The value contains
  leaf identifiers only.
- `TableTransfer` displays option attributes using `columns` entries with
  `key` and `title`. Search matches the label and displayed columns.
  The header checkbox selects the current page. Each panel paginates locally
  with `pageSize` (default 10). Checked rows persist across pages and searches.

Both inputs accept `searchable`, `sourceTitle`, `targetTitle`, `searchLabel`,
`emptyText`, `addText` and `removeText` in `x-component-props`.

### Summary and workflow displays

Register `AdvancedMaterials` with `SchemaField`. All three displays are
`void` nodes. Their configuration belongs in `x-component-props`. For example,
these properties can follow the existing fields in a form schema.

```json
{
  "summary": {
    "type": "void",
    "x-component": "Descriptions",
    "x-component-props": {
      "title": "Review your request",
      "fields": ["contact.name", "destination", "amount"],
      "columns": 2,
      "bordered": true,
      "emptyText": "—"
    }
  },
  "history": {
    "type": "void",
    "x-component": "Timeline",
    "x-component-props": {
      "title": "History",
      "reverse": true,
      "events": [
        { "title": "Received", "date": "2026-12-18", "status": "success" },
        { "title": "Review", "description": "Finance", "status": "pending" }
      ]
    }
  },
  "outcome": {
    "type": "void",
    "x-component": "Result",
    "x-component-props": {
      "status": "rejected",
      "title": "Request declined",
      "description": "Attach a receipt and submit again."
    }
  }
}
```

Descriptions reads scalar values and lists of scalars from the current form.
It resolves option labels from mounted fields and skips hidden fields,
Password and InputOTP. Use the advanced document contracts to track and
rename dependencies. Timeline preserves the source order unless `reverse`
is enabled. Each event can supply its own date string. Result and event
statuses are `success`, `error`, `rejected`, `warning`, `pending` and `info`.

For live updates, set `workflow: true` on Timeline or Result. In a Vue host,
provide a reactive display model above the form using the exported key.

```ts
import { provide, shallowRef } from 'vue'
import {
  WorkflowDisplayKey,
  type WorkflowDisplay,
} from '@formivue-design/shadcn-advanced-runtime'

const workflow = shallowRef<WorkflowDisplay>()
provide(WorkflowDisplayKey, workflow)
function updateWorkflow(snapshot: WorkflowDisplay) {
  workflow.value = snapshot
}
```

Pass `updateWorkflow` as the `onSnapshot` listener of `WorkflowSimulation`,
or populate the ref from your application. A snapshot contains a localized
`title`, a `status` and an `events` array. The simulator includes actor names
and comments. Submitted values stay separate from the display model.

### Range, date and color inputs

Add any of these entries to the form schema's `properties` and register
`AdvancedMaterials` in the renderer.

```json
{
  "limits": {
    "type": "array",
    "items": { "type": "number" },
    "default": [20, 50, 80],
    "x-component": "RangeSlider",
    "x-component-props": {
      "handles": 3,
      "min": 0,
      "max": 100,
      "step": 0.5,
      "minDistance": 5,
      "marks": [0, 25, 50, 75, 100],
      "unit": "%"
    }
  },
  "dates": {
    "type": "array",
    "items": { "type": "string" },
    "x-component": "MultiDatePicker",
    "x-component-props": {
      "locale": "fr-FR",
      "min": "2027-01-01",
      "max": "2027-03-31",
      "disabledDates": ["2027-01-15"],
      "maxCount": 4
    }
  },
  "accent": {
    "type": "string",
    "default": "#0284C780",
    "x-component": "ColorPicker",
    "x-component-props": {
      "alpha": true,
      "presets": ["#0284C7", "#16A34A", "#9333EA80"],
      "allowClear": true
    }
  }
}
```

- **RangeSlider** emits an ordered numeric array. Set `handles` from 2 to 20
  or omit it to infer the count from the value. With no usable initial value,
  the handles start evenly distributed and the first edit commits the values.
  Set a field default to submit initial thresholds without interaction.
  The minimum distance rounds up to whole steps. Use `vertical`, `showValue`
  and `showTooltip` to configure the presentation.
- **MultiDatePicker** emits unique ISO dates sorted chronologically, without
  times or time zone conversion. Bounds are inclusive. Zero or an omitted
  `maxCount` allows any number of days. Clearing emits an empty array.
- **ColorPicker** accepts three or six hexadecimal digits, plus four or eight
  when `alpha` is enabled. It expands short input to uppercase HEX on commit.
  The last two digits encode opacity from 00 to FF. Clearing emits an empty
  string. Override `opacityLabel` and `clearLabel` to localize the controls.

### AutoComplete and Mentions

Both fields store plain text. A user can keep an arbitrary value. Selecting
an AutoComplete suggestion inserts its label. Mentions inserts the active
prefix and the option value, preserving surrounding text. Options without a
prefix match every configured prefix. For instance, add these fields to
`schema.properties` with `AdvancedMaterials` in the renderer.

```json
{
  "city": {
    "type": "string",
    "x-component": "AutoComplete",
    "enum": [{ "value": "evry", "label": "Évry" }],
    "x-component-props": { "minChars": 1, "maxResults": 8 }
  },
  "comment": {
    "type": "string",
    "x-component": "Mentions",
    "enum": [
      { "prefix": "@", "value": "alice", "label": "Alice Martin" },
      { "prefix": "#", "value": "DEV-42", "label": "Order" },
      { "prefix": "$", "value": "amount", "label": "Amount" }
    ],
    "x-component-props": { "prefixes": ["@", "#", "$"], "rows": 4 }
  }
}
```

Local search matches labels and values without case or accent distinctions.
Arrow keys skip disabled entries. Enter inserts the highlighted option and
Escape dismisses suggestions. A mention starts at a word boundary. Handles
can contain letters, digits, underscores and hyphens.

For remote suggestions set `remote` to true, choose a `connector` identifier
and optionally change `debounce` (milliseconds, default 250). Provide a
loader above the form in Vue or pass it to `AdvancedPreviewFrame` as
`suggestions`. The loader receives the field path, connector identifier,
search fragment, prefix and abort signal. Return the matching options in
display order. For example, given an application function `lookupCities`:

```ts
import { provide } from 'vue'
import { SuggestionLoaderKey } from '@formivue-design/shadcn-advanced-runtime'

provide(SuggestionLoaderKey, async ({ connector, query, signal }) => {
  if (connector !== 'cities') throw new Error('Unknown source')
  return lookupCities(query, signal)
})
```

The runtime has no default network transport. Customize `placeholder`,
`emptyText`, `loadingText` and `retryText` for the host language.

### Statistic, Progress and QRCode

These displays use void fields and add no values to the submission. Use
`sourcePath` for live form data or omit it to use `amount`, `current` or
`content`, respectively. Missing or hidden sources show `emptyText`.
The example below assumes numeric fields `paid` and `total` and a string
field `reference` in the same form.

```json
{
  "balance": {
    "type": "void",
    "x-component": "Statistic",
    "x-component-props": {
      "sourcePath": "paid",
      "format": "currency",
      "currency": "EUR",
      "locale": "fr-FR"
    }
  },
  "completion": {
    "type": "void",
    "x-component": "Progress",
    "x-component-props": {
      "sourcePath": "paid",
      "goalPath": "total",
      "showValues": true,
      "circular": true
    }
  },
  "ticket": {
    "type": "void",
    "x-component": "QRCode",
    "x-component-props": {
      "sourcePath": "reference",
      "title": "Booking reference",
      "size": 200,
      "level": "M"
    }
  }
}
```

Statistic formats percentages as ratios (0.25 gives 25%). Progress uses
a fixed `goal` of 100 by default. A nonpositive goal shows the empty state.
The gauge stays between 0 and 100% while `showValues` keeps actual figures.

QRCode encodes the scalar value locally as an SVG with a four-module margin.
Choose error correction L, M, Q or H. Larger payloads need more space.
Encoding failures display `errorText`. Anyone who can scan the code can
read its contents even when `showText` is off.

### Calendar, Tour and DataTable

These displays are void fields. Calendar selection, tour navigation and table
controls stay local to each instance. For example, add these entries to
the form schema's `properties` alongside a field named `contact`.

```json
{
  "agenda": {
    "type": "void",
    "x-component": "Calendar",
    "x-component-props": {
      "initialDate": "2026-03-05",
      "locale": "en-GB",
      "events": [
        { "date": "2026-03-05", "title": "09:00", "status": "available" },
        { "date": "2026-03-05", "title": "14:00", "status": "busy" }
      ]
    }
  },
  "guide": {
    "type": "void",
    "x-component": "Tour",
    "x-component-props": {
      "steps": [
        {
          "title": "Contact",
          "path": "contact",
          "description": "Enter a work email."
        },
        { "title": "Review", "description": "Check the appointment time." }
      ]
    }
  },
  "appointments": {
    "type": "void",
    "x-component": "DataTable",
    "x-component-props": {
      "rowKey": "id",
      "multiSort": true,
      "columns": [
        { "key": "city", "title": "City", "fixed": "left", "filterable": true },
        { "key": "time", "title": "Time", "fixed": "right" },
        { "key": "notes", "title": "Notes", "detail": true }
      ],
      "rows": [
        { "id": 1, "city": "Lyon", "time": "14:00", "notes": "Room 3" },
        { "id": 2, "city": "Lyon", "time": "09:00", "notes": "Room 1" }
      ]
    }
  }
}
```

Calendar uses local dates in YYYY-MM-DD format and starts on Monday unless
`sundayFirst` is enabled. Omit the status for a regular event. Select a day
to read all entries or use the arrow keys to move by day or week.
Availability is informational and does not reserve a slot.

Tour shows the current step beside the standard FormItem control matching
the field address. Untargeted steps and targets unavailable in the DOM use
the guide's own block. The form remains editable. Escape in the step closes
the guide and returns focus to the start button.

DataTable and TableTransfer accept nested column groups. A group has a
`title` and a non-empty `children` list. Give each leaf a unique `key` and
a source `title`. Only leaves access data. DataTable computes header spans
after pinning columns and removing detail fields from the main grid.
For multilingual documents, set `x-i18n` on each group or leaf in
`ui.json`. The transformer resolves the titles before rendering.

DataTable combines the global search with all column filters before paging.
With `multiSort`, click headers in priority order. Repeated clicks cycle
through ascending, descending and unsorted. Pinned columns use 12rem each.
Keep at least one regular column. Detail columns appear together below the
expanded row. Use a unique, stable row key across data refreshes.

### Visual choices and step progress

ToggleGroup accepts `variant` values `buttons`, `segmented` and `cards`.
Supply an optional text icon on any option. Cards also display an image and
description, for example `{"value":"bike","label":"Bike","icon":"🚲","image":"/bike.webp","description":"Two wheels"}`.
The submitted value still contains only the selected ID or IDs.

Stepper supports `vertical` and `showProgress`. Progress follows the current
conditional route. Validation errors mark the current step and retain its
answers until the user can continue.

### Matrix and MatrixTable

Use `type: "object"` with either component. Give every row and column a
unique string `id` within its axis and a display `label`. IDs accept letters,
digits, underscores and hyphens. Names inherited from Object.prototype are
reserved. Reordering or relabelling keeps the same answers. Changing an ID
creates a new key. Existing data under the previous key stays in the object.

Matrix stores one column ID per row, or an array of IDs with `multiple: true`.
For example, the following field can store `{"service":["fast","clear"]}`.

```json
{
  "type": "object",
  "x-component": "Matrix",
  "x-component-props": {
    "multiple": true,
    "rows": [{ "id": "service", "label": "Service", "required": true }],
    "columns": [
      { "id": "fast", "label": "Fast" },
      { "id": "clear", "label": "Clear" }
    ]
  }
}
```

MatrixTable stores an object for each row, for example
`{"a":{"qty":2,"ready":false}}`. Columns accept `text` (default), `number`
with optional `min` and `max`, `boolean`, `date` (YYYY-MM-DD) and `select`
with a non-empty list of unique string `options`. Mark a row or column
`required` for all its cells, or require the field to require every answer.

```json
{
  "type": "object",
  "x-component": "MatrixTable",
  "x-component-props": {
    "rows": [{ "id": "a", "label": "Item A" }],
    "columns": [
      { "id": "qty", "label": "Quantity", "type": "number", "min": 0 },
      { "id": "ready", "label": "Ready", "type": "boolean" }
    ]
  }
}
```

Use Tab or the arrow keys to navigate, Space to select and Enter to move down.
Up and Down keep their native behavior inside a select. Paste tab-separated
cells starting at the focused cell. To import UTF-8 CSV, use a comma or
semicolon, start with the header `id` and identify each column by its ID.

```csv
id,ready,qty
a,false,2
```

An empty cell clears an optional answer. Missing rows and columns retain
their values. A malformed record, unknown or duplicate ID, oversized paste
or invalid cell cancels the entire operation. Both features run locally.
Set `allowImport` or `allowPaste` to false to disable either feature.

### Signature

Use a string field. The component keeps a local draft until confirmation.
Users can draw with a mouse, pen or touch, type their name, or import a PNG
or JPEG up to 5 MB. Switching modes discards the draft. Undo removes one
stroke. The form validator rejects pending drafts. Set `required` to require
a confirmed signature.

```json
{
  "type": "string",
  "title": "Signature",
  "required": true,
  "x-component": "Signature",
  "x-decorator": "FormItem",
  "x-component-props": {
    "locale": "fr-FR",
    "inkColor": "#172554",
    "strokeWidth": 3,
    "allowType": true,
    "allowImport": true,
    "allowExport": true,
    "lockOnConfirm": true
  }
}
```

Confirmation stores a 900 × 300 PNG as a `data:image/png;base64,...` value.
Import and rendering happen in the browser. The saved value travels with
the form data and may appear in exports or snapshots. Handle those files as
sensitive data. A normal form reset restores the initial value.

`lockOnConfirm` hides the edit controls after confirmation. Set it to
`false` to allow clearing the value and starting again. `allowExport`
controls the PNG download link. Both settings affect the interface only.
For identity checks, tamper evidence or certified electronic signing,
integrate a separate signing service in the host application.

### RichText

Use a string field for a formatted answer. The default `AdvancedMaterials.RichText`
displays sanitized HTML and reports an unavailable editor for editable fields.
For editing, register [RichTextMaterials](https://github.com/stefapi/formivue-design/tree/main/design/rich-text-runtime) after
`AdvancedMaterials`, or combine `AdvancedBaseMaterials` and `richTextRuntime`
in the extension registry. The base map omits RichText to avoid duplicate keys.

```json
{
  "type": "string",
  "title": "Notes",
  "x-component": "RichText",
  "x-decorator": "FormItem",
  "x-component-props": {
    "locale": "en-US",
    "placeholder": "Add notes…",
    "minHeight": 140,
    "toolbar": true,
    "showCount": true,
    "maxLength": 1200
  }
}
```

The field emits an HTML string such as `<p>Some <strong>notes</strong></p>`.
Empty content emits an empty string. Set `maxLength` in the component props
to validate text characters without counting markup. A schema-level string
length constraint would also count the tags. Hiding the toolbar keeps
keyboard shortcuts available.

DOMPurify filters initial display, pasted HTML and emitted edits. Supported
markup includes paragraphs, line breaks, H2 and H3 headings, emphasis,
underline, strikethrough, lists, quotations, code and HTTP, HTTPS or mailto
links. Images, embedded media, scripts, inline styles and event handlers are
excluded. Rendering an existing value leaves the original form data intact.
Apply equivalent filtering at any independent storage or rendering boundary.

### MediaUpload

Use an array field. Users review their selection locally before sending it.
The gallery supports larger image previews, reordering and removal.
Text and JSON files show an excerpt from the first 4096 bytes. Other
documents show the file name, type and size.

```json
{
  "type": "array",
  "title": "Attachments",
  "x-component": "MediaUpload",
  "x-decorator": "FormItem",
  "x-component-props": {
    "accept": "image/*,.pdf,.txt",
    "multiple": true,
    "maxCount": 6,
    "maxSize": 10,
    "crop": true,
    "gallery": true,
    "reorderable": true,
    "locale": "en-US"
  }
}
```

`maxSize` applies to each file in MiB. PNG, JPEG and WebP files support
cropping. Drag the selection or use the keyboard sliders. Set `aspectRatio`
to a positive width divided by height to enforce a shape, or omit it to let
the user choose. Restore the original before confirming if needed.

Without `action`, confirmation creates temporary browser blob URLs. These
are local previews and cannot be reopened from saved JSON in a new session.
For persistent files, configure a trusted upload endpoint using `action`,
`method`, `name` and optionally `withCredentials`. The host may also supply
`headers` and `data`. Confirmation submits the reviewed files through Upload,
one multipart request per file. Return a JSON object containing a persistent
`url`. Apply file type and size checks on the server as well.

The field stores standard Upload entries with stable UIDs. Pending drafts,
uploads in progress and failed transfers block validation. Removing a file
cancels its pending request. It does not delete a remote resource.

### Address and location

Use an object field. The stored `AddressValue` has optional string properties
`street`, `line2`, `postalCode`, `city`, `region` and `country`. Keep postal
codes as strings to preserve leading zeroes. A required field needs street,
postal code, city and country. If provided, numeric `latitude` and `longitude`
must form a pair in the ranges −90 to 90 and −180 to 180 respectively.

```json
{
  "type": "object",
  "title": "Destination",
  "x-component": "Address",
  "x-decorator": "FormItem",
  "x-component-props": {
    "locale": "fr-FR",
    "autocomplete": true,
    "provider": "office",
    "minChars": 3,
    "debounce": 250,
    "maxResults": 6,
    "showCoordinates": true,
    "allowGeolocation": false
  }
}
```

Register providers with Vue before mounting. Each provider returns structured
suggestions with a street and an optional display label. Only its registry
key belongs in the schema. Without a matching provider the field uses manual
entry. Providers receive the query, field path, locale and an abort signal.
Keep service credentials in the host or server. Honor the signal when
performing a remote lookup.

```ts
import {
  AddressProvidersKey,
  type AddressProvider,
} from '@formivue-design/shadcn-advanced-runtime'

const office: AddressProvider = async ({ query }) => {
  const sites = [
    {
      street: '8 avenue des Écoles',
      postalCode: '06000',
      city: 'Nice',
      country: 'France',
    },
  ]
  return sites.filter((site) =>
    site.street.toLowerCase().includes(query.toLowerCase()),
  )
}
app.provide(AddressProvidersKey, { office })
```

Select a suggestion with the arrow keys and Enter, or dismiss it with Escape.
An address change clears stale coordinates. Editing the apartment or floor
preserves them. With both `showCoordinates` and `allowGeolocation` enabled,
the user can request device coordinates explicitly. This does not perform
reverse geocoding or send the position to the suggestions provider. Denying
access leaves manual entry available.


## Action groups

Merge `AdvancedMaterials` from `@formivue-design/shadcn-advanced-runtime/actions` with the standard `Materials`. Mount `FormActionProvider` inside `FormProvider` around the schema and provide `options.onSubmit` to enable Submit.

Use a `void` schema with Button, Submit or Reset children in `properties`. Each child owns its click sequence in `x-actions`. ButtonGroup supports `direction` and `compact` spacing. ActionBar also accepts groups and dropdowns, with an optional heading in `label` and a `sticky` bottom position. DropdownButton supports a translated `label`, `start` or `end` alignment and keyboard navigation. Closing it leaves pending actions mounted.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/shadcn-advanced-runtime) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/shadcn-advanced-runtime) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
