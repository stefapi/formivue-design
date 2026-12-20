# @formivue-design/connector-builder

A controlled Vue editor for versioned REST definitions. It accepts a field
catalog and emits a fresh document for each edit. Network tests are opt-in.

## Installation

```sh
npm install @formivue-design/connector-builder vue@^3.5.0
```

The example imports `@formivue/connectors` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue/connectors
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/structure-editor`, `@formivue/connectors`.

## Usage

Bind the editor to a Vue ref. The catalog describes which form values can supply request parameters and receive results.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ConnectorBuilder } from '@formivue-design/connector-builder'
import '@formivue-design/connector-builder/styles.css'
import {
  createConnectorSecrets,
  type ConnectorDocument,
} from '@formivue/connectors'

const secrets = createConnectorSecrets()
const transport = (url: string, init: RequestInit) => fetch(url, init)
const document = ref<ConnectorDocument>({ version: '1.0', connectors: [] })
const fields = [{ path: 'city', label: 'City', options: true }]
</script>

<template>
  <ConnectorBuilder
    v-model="document"
    :fields="fields"
    :secrets="secrets"
    :transport="transport"
    locale="en"
  />
</template>
```

Use `validConnectorDraft(document, fields)` before saving. Set
`options: false` for fields without choice support. The editor supports
English, French and Spanish.

By default all connectors are editable. Set `activeConnectorId` to a matching
ID to show one editor while keeping the full document in `v-model`. A custom
`#navigation="{ add }"` slot replaces the default add button. Call `add()`
to append a blank draft, or use the slot's `addFrom(preset)` with a
`RestConnector` excluding its ID. Select the generated ID when handling
the updated document.

In the designer add a Select field, open **Connectors**, then **Add
connector**. Use GET with `/formivue-cities.json`, choose **Choices** and
select the field. Enter `cities` for the JSON path, `name` for the label
and `id` for the value. Apply the document, open **Preview** and choose
**Run**. The example uses a local asset. The playground supports scalar
fields outside repeating rows. Review the endpoint and parameter sources
before running a connector from an imported project.

## Building a POST body

Select **Visual JSON** to turn the current parameters into object properties.
Select a node in the shared structure tree to edit its name, type, value or
operator in the properties panel. Objects and arrays offer child controls.
Bind **Field** to a form path to send a scalar or a whole list. Search by
name, type or path. The diagnostics summary reveals invalid rows even in
collapsed branches and **Go to first error** focuses the affected control.

Drag a row onto a container to append it or onto a row edge to insert it
before or after that row. Moving a property into an array drops the key.
Moving an item into an object creates a free property name. Use **Alt+Up**
and **Alt+Down** to reorder siblings, or **Shift+F10**, **Move to…**, then
Enter on the destination to choose a position. **Ctrl+D** or **Cmd+D**
duplicates a branch. Formula operands and list sources have fixed positions.

The builder stylesheet imports the tree styles. Custom hosts can use
`connectorBodySessionAdapter` with `createStructureSession` from
`@formivue-design/structure-editor` and a context containing `fields` and
optional `locale`. Call `session.refresh()` to check the available fields
after opening a document or changing the context. Keep the session local
and export only `session.document` when `session.valid` is true.

The two modes keep separate drafts while the builder is mounted. Only the
active mode is exported. A JSON body uses `parameters: []`. Incomplete
edits such as duplicate keys stay local. Track `@body-validity` with a
handler accepting `(connectorId, valid)` and disable saving while any
existing connector has an invalid draft. Also check `validConnectorDraft`
on the document before saving.

### JSON source and variables

Switch to **JSON source** to paste or edit a strict JSON value. Type `{{`,
use the arrow keys and press Enter, or choose **+ Variable** to insert a
field at the cursor. **Format** indents a valid document.

```json
{
  "customer": { "id": "{{client.id}}" },
  "items": "{{lines}}",
  "active": true,
  "literal": "\\{{client.id}}"
}
```

A whole string of the form `"{{path}}"` binds a field and preserves its
runtime type, including objects and lists. To send a literal beginning
with `{{`, prefix it with a backslash (written `\\` in JSON). Double the
leading backslash when one already precedes the delimiter. Property names
are literal. There is no expression evaluation or string interpolation.

The source and visual editors share one typed body. Switching views
preserves the accepted text until a tree edit or explicit formatting.
Use **Restore last valid JSON** to discard an invalid source edit. Syntax errors, duplicate or reserved keys, unknown
variables and numbers that would lose precision block conversion and
testing. The last valid document stays available to the host while the
editor reports an invalid draft through `bodyValidity`.

The text area works without Monaco. Pass a `loadMonaco` function returning
the host's Monaco loader promise to enable the **Monaco** button. For
example, with the optional code editor extension installed in the Vue app,
read `const loader = useCodeEditor()?.loader` from
`@formivue-design/vue-settings-form` in setup and pass
`loadMonaco: loader ? () => loader.init() : undefined`. The text area
remains available if loading fails.

### Workflow inputs

Include `{ path: '$context.requester', type: 'string' }` or `{ path: '$steps.order.value', unavailableFor: ['create-order'] }` in `fields`. Use connector IDs in `unavailableFor` to exclude unreachable sources from the tree and source suggestions. These variables are body inputs only. Use `type: 'array'` and `rowPaths: ['label', 'value']` for mapped options. Provide samples for isolated tests and use `createConnectorReader` at runtime.

### List mapping, formulas and conditions

Choose **Map list**, pick a list field and edit **Each row**. Use **Row field**
for a relative path such as `product.id`, or leave it empty for the entire row.
Provide `rowPaths` on array field descriptors to suggest column names.
**Field** still refers to global form values. **Condition** wraps the existing
value in its true branch. Choose **+ Else** to provide a fallback.

In **JSON source**, type `{{@` for row suggestions. This example drops
rows with a non-positive quantity and calculates a total for each remaining
row.

```json
{
  "$map": [
    "{{lines}}",
    {
      "$if": [
        "gt",
        "{{@.qty}}",
        0,
        {
          "article": "{{@.sku}}",
          "total": { "$formula": ["multiply", "{{@.qty}}", "{{@.price}}"] }
        }
      ]
    }
  ]
}
```

Each directive occupies its own object. Use `{{@}}` for the whole row.
Formulas accept `add`, `subtract`, `multiply` and `divide`. Conditions accept
`eq`, `ne`, `lt`, `lte`, `gt` and `gte`. A fifth argument to `$if` supplies
the false branch. Omit it to filter out the property or item. A root
condition always needs a false branch. Prefix a literal key beginning with
`$` with another `$`, for example `"$$map"` sends the key `"$map"`.

### Other formats

Select **Other formats** on a POST to switch between **Text**, **XML**,
**URL-encoded** and **Multipart**. Each format retains its draft while the
builder is mounted. Only the active format is saved. In a text or XML
template, place the cursor and choose a scalar variable. In a form body,
use **+ Add value** and choose a constant or a field in the properties
panel. The searchable tree lists parts in request order. Each part keeps
its own position and binding, even when names repeat. Use the row menu
to duplicate or remove a part, or Alt + ↑ / ↓ to reorder it. Incomplete
parts remain local and block testing until corrected.

For multipart, expose upload fields with `type: 'file'`. Use **+ Add file**
to bind the part name to the field path. Select temporary test files in the
test panel. Preview lists their metadata. The test sends the files and
lets the browser generate the multipart boundary. Remove any manual
`Content-Type` header first. The saved definition contains no binary data.
After reload the user must select local files again.

## Testing in the editor and at runtime

Pass `samples` as a record of field paths to editable test strings. Use JSON strings for arrays and objects. Keep credentials and files out of samples. The test inputs stay separate from the connector document.

Use **Preview** without a transport to resolve the URL, headers and JSON
body locally. Missing session secrets appear by header name. The **Request**,
**Body** and **Response** tabs share a single snapshot. Switch tabs with
the arrow keys, Home or End. **Clear** discards the snapshot.

Pass a host-authorized `transport` to enable **Test**. The editor accepts
temporary inputs for field parameters. Specify `type` on each field to
distinguish numbers and booleans from strings. Test before choosing a
target, then pick a scalar path or list and its label and value paths.
The report shows HTTP status and elapsed time. JSON error responses are
available for diagnosis. Only successful responses offer mappings. Session
credentials and common sensitive JSON properties are masked. The preview
limits each JSON display to 32,000 characters. Suggestions use the first
array element and a bounded traversal. Manual paths remain available.

Share the session object from `createConnectorSecrets()` with the runtime.
The exported `ConnectorTest` component takes `connector`, optional `transport`, `secrets`,
`locale` and an optional `read(fieldPath)` callback for live form values.
Supply `onMap(output)` to edit the mapping. Tests send actual requests,
including POST bodies, without writing the response into the form. Review
destinations before testing imported projects.


When the host supplies a simulated transport, pass `isSimulated(connector)` to `ConnectorBuilder` or `simulated` to `ConnectorTest` to identify a local test. These flags only affect the notice. The host must provide the transport that handles the request locally.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/connector-builder) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/connector-builder) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
