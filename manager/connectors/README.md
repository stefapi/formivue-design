# @formivue/connectors

Describe REST requests and map JSON responses with no runtime dependencies.
The caller supplies the value reader and transport. Parsing a document
does not initiate requests.

## Installation

```sh
npm install @formivue/connectors
```

## Usage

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
  fetch,
)
```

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

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/manager/connectors) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
