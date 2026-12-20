# @formivue/connectors

Describe REST requests and map JSON responses with no runtime dependencies.
The caller supplies the value reader and transport. Parsing a document
does not initiate requests.

## Installation

```sh
npm install @formivue/connectors
```

## Dependencies

This package has no runtime or peer dependencies.

## Usage

Load city options for a selected country. This example supplies a local response to exercise the mapping without making an HTTP request.

```ts
import {
  executeConnector,
  validateConnectorDocument,
  type ConnectorDocument,
} from '@formivue/connectors'

const document: ConnectorDocument = {
  version: '1.0',
  connectors: [
    {
      id: 'cities',
      name: 'Cities',
      method: 'GET',
      url: '/api/cities',
      parameters: [{ name: 'country', field: 'address.country' }],
      output: {
        kind: 'options',
        field: 'city',
        path: 'data.items',
        label: 'name',
        value: 'id',
      },
    },
  ],
}

validateConnectorDocument(document)
const connector = document.connectors[0]
const values: Record<string, string> = { 'address.country': 'FR' }
const result = await executeConnector(
  connector,
  (field) => values[field],
  async () =>
    Response.json({ data: { items: [{ id: 'lyon', name: 'Lyon' }] } }),
)
console.log(result)
```

Replace the last argument with `fetch` to call your own `/api/cities` endpoint.

Use a root-relative path or an HTTPS URL without embedded credentials,
query or fragment. Set parameters separately with `{ name, field }` or
`{ name, value }` for a fixed string. GET encodes a query string and POST
sends a flat JSON object, preserving scalar field types. Missing inputs
fail before the request. The transport receives a fetch-compatible request
with credentials omitted and redirects disabled. The optional fourth
argument is an abort signal.

`connectorRequest` builds the request independently. `mapConnectorResponse`
maps a JSON sample offline. Paths use dot-separated property names and
array indices. An empty output path selects the root. Use
`{ kind: 'value', field: 'title', path: 'item.title' }` for a scalar.
Option labels and unique values must be strings or numbers.

Store credentials outside connector definitions. Hosts own endpoint
authorization, authentication and the decision to send form data.

## Custom JSON bodies

A POST without `body` still serializes its parameters as a flat object.
For a custom POST set `parameters: []`. Mixing the two modes or adding
a body to GET fails validation before transport.

```ts
import { resolveConnectorBody, type ConnectorBody } from '@formivue/connectors'

const body: ConnectorBody = {
  kind: 'json',
  value: {
    kind: 'object',
    properties: {
      employee: { kind: 'field', path: 'employee.name' },
      travel: {
        kind: 'object',
        properties: {
          budget: { kind: 'field', path: 'amount' },
          currency: { kind: 'literal', value: 'EUR' },
        },
      },
      expenses: { kind: 'field', path: 'rows' },
      flags: { kind: 'array', items: [{ kind: 'literal', value: false }] },
    },
  },
}
const post = { ...connector, method: 'POST' as const, parameters: [], body }
const values = resolveConnectorBody(body, read)
const result = await executeConnector(post, read, fetch)
```

`resolveConnectorBody` returns JSON data without sending a request. Each
distinct field path is read once per resolution. The host reader controls
which fields can be sent. A field can supply a scalar, an object or an
entire array. Use `literal` for JSON scalars including null. Strings are
never evaluated. Missing required fields, non-finite numbers, unsafe keys and
non-JSON objects fail before transport. Templates allow up to 10,000
nodes and depth 32. Field data allows 64 nested containers.

`connectorInputPaths(request)` lists referenced paths in first-use order.
`validateConnectorBody` validates a standalone template. The same contract
works in version 1.0 documents, with the existing header and response mapping.

### Workflow variables

Wrap the form reader with `createConnectorReader` from this package. The host chooses which data to expose. Keep credentials out of both scopes.

```ts
const read = createConnectorReader((key) => form.getValuesIn(key), {
  context: { requester: execution.requester, locale: 'fr-FR' },
  steps: execution.steps,
})
const body = resolveConnectorBody(
  {
    kind: 'json',
    value: { kind: 'field', path: '$steps.order.value' },
  },
  read,
)
```

Body fields can read `$context.*` and `$steps.<id>.value`, `.actor` or `.status`. Use a single safe path segment for the step ID. Missing properties throw without falling back to form data. The same paths work in text and XML templates and ordinary form parts. File parts, legacy parameters and output targets still require form paths.

### Mapping lists and conditional output

The following body returns one total for each row with a positive quantity.

```ts
const totals: ConnectorBody = {
  kind: 'json',
  value: {
    kind: 'map',
    source: { kind: 'field', path: 'lines' },
    template: {
      kind: 'if',
      op: 'gt',
      left: { kind: 'row', path: 'qty' },
      right: { kind: 'literal', value: 0 },
      then: {
        kind: 'formula',
        op: 'multiply',
        left: { kind: 'row', path: 'qty' },
        right: { kind: 'row', path: 'price' },
      },
    },
  },
}
```

- `map` takes an array from a field or an enclosing row. It preserves order
  and returns an empty list for an empty source. `row` reads an own property
  path on the innermost row, with the empty path selecting the whole row.
  `field` always reads from the host. `connectorListPaths(body)` reports
  the global list sources. Relative paths never reach the host reader.
- `formula` combines numeric operands with `add`, `subtract`, `multiply` or
  `divide` using JavaScript numbers. Non-finite results stop the request.
- `if` compares scalars with strict `eq` or `ne`, or numbers with `lt`, `lte`,
  `gt` or `gte`. A reference returning undefined in a comparison counts as
  null. Reader exceptions propagate. Only the chosen branch runs.
  Without `else`, a false condition omits a property, array item or mapped
  row. Root values and required operands need both branches. An explicit
  literal null remains in the output.
- Resolution allows up to 100,000 evaluation and field-copy steps per body.

## Other POST formats

Keep `parameters: []` and choose one body. The text and XML templates read
scalar values from the host. A backslash before `{{` quotes the placeholder.
XML variables are escaped for text and quoted attributes. DTDs and entity
declarations are rejected. In environments with `DOMParser`, the runtime
also checks the resulting XML for well-formedness.

```ts
import type { ConnectorFormatBody } from '@formivue/connectors'

const examples: ConnectorFormatBody[] = [
  { kind: 'text', template: 'Order {{order.id}}' },
  { kind: 'xml', template: '<order id="{{order.id}}"/>' },
  {
    kind: 'urlencoded',
    parts: [
      { kind: 'literal', name: 'source', value: 'web' },
      { kind: 'field', name: 'tag', path: 'tags' },
    ],
  },
  {
    kind: 'multipart',
    parts: [
      { kind: 'field', name: 'id', path: 'order.id' },
      { kind: 'file', name: 'attachment', path: 'documents' },
    ],
  },
]
```

The runtime sets UTF-8 content types for `text/plain`, `application/xml`
and `application/x-www-form-urlencoded`. Form parts preserve order and
repeated names. A list of scalar values produces one entry per value.
Null becomes an empty string. A missing required value stops the request.

Multipart returns native `FormData`. Leave `Content-Type` unset so the
transport supplies the boundary. The reader can return a local `File`,
`Blob`, `FileList`, an upload entry with a local file, or an array of
files or entries. File parts require at least one local file. A URL or a
saved metadata record alone cannot be sent. Only field paths belong in
the connector document. Inspection shows file names, MIME types and byte
sizes. Responses still use the JSON mapping contract for all POST formats.

## Headers and JSON tests

Public values are part of the document. For credentials, store only
`{ name, secret: true, scheme? }`. The resolver receives the request and
header. Check the destination before providing credentials. A missing
secret stops the request. Header names must be unique ignoring case.

```ts
import { createConnectorSecrets, testConnector } from '@formivue/connectors'

const secrets = createConnectorSecrets()
const bearer = {
  name: 'Authorization',
  scheme: 'Bearer',
  secret: true,
} as const
const request = {
  ...connector,
  headers: [bearer, { name: 'X-Region', value: 'eu' }],
}
secrets.set(request, bearer, sessionToken)
const sample = await testConnector(
  request,
  read,
  fetch,
  signal,
  secrets.resolve,
)
const result = await executeConnector(
  request,
  read,
  fetch,
  signal,
  secrets.resolve,
)
secrets.clear()
```

These calls each send a request. Use `mapConnectorResponse(request, sample.data)`
to try a mapping without sending another request. `testConnector` also accepts
a request without an output and returns `{ status, data }` for successful JSON.
`connectorRequest` takes the resolver as its third argument.

The session helper keys values by connector ID, method, URL, header name and
scheme. Use a separate instance per project and session. Omit the scheme for
raw API keys such as `X-API-Key`. Basic expects the already encoded payload.
Keep long-lived service credentials on your server.

## Offline preview and HTTP diagnostics

Use the inspection APIs when displaying a request to an editor user.
Neither requires a finished response mapping.

```ts
import { previewConnectorRequest, inspectConnector } from '@formivue/connectors'

const preview = previewConnectorRequest(request, read, secrets.resolve)
// Only call this second function after an explicit test action.
const report = await inspectConnector(
  request,
  read,
  fetch,
  signal,
  secrets.resolve,
)
```

The preview resolves the method, URL, headers and optional resolved body
without calling a transport. It lists missing session header names in
`missingSecrets`. Inspection uses the same builder, sends once when credentials
are present, and returns a masked `request`, elapsed `durationMs`, HTTP
`status` and parsed `data` when available. Check `error` for `secrets`,
`network`, `http` or `json`. HTTP errors may include a JSON response.
Responses with status 204 or 205 have no data. Invalid request definitions,
input resolution failures and cancellation reject the operation.

Inspection masks secret headers, known session values and common credential
keys in query parameters and JSON. It cannot recognize every application
secret or arbitrary encoding. Use synthetic test data and avoid logging the
report. The transport receives the real credentials. The lower-level
`connectorRequest`, `testConnector` and `executeConnector` APIs still use
unmasked data.

## Field reactions

Use `connectorReactionSource(connector, transport, resolveHeader)` to adapt
an approved definition for the reaction session in `@formivue/json-schema`.
The adapter uses the same parameter and body readers, header resolver,
response mapping and abort signal as explicit execution. The host can also publish
scalar `$context` and `$steps` inputs with `setReactionContext` from
`@formivue/json-schema`. A linked request waits for every scoped input.
The host must approve both the destination and the data it may receive.
Create a new adapter and session after editing a definition.

## Action parameters

The optional sixth argument to `executeConnector` supplies scalar overrides by declared parameter name for GET and flat POST requests. Unspecified parameters retain their configured values. For a custom body, the field reader supplies substitutions. The optional `@formivue/actions/connectors` adapter handles both modes, propagates cancellation and guards field writes.

## Package links

[npm](https://www.npmjs.com/package/@formivue/connectors) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/connectors) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
