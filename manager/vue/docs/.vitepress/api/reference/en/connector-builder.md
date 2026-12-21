## Describe sources and destinations

`ConnectorBuilder` receives a document and a field catalog. Supply source types and available paths. For a remotely populated choice, the destination must accept options. For a body containing a list, map its list path to an array and expose paths within each row.

`validConnectorDraft` returns `false` for an invalid document, missing target or source unavailable to this connector. `unavailableFor` lets the host exclude a dependency that will not be ready at execution time. This check does not contact the server.

## Separate body validity from network success

Keep the document emitted by `update:modelValue` and track `bodyValidity` while editing the request. `ConnectorTest` lets you inspect the HTTP exchange. Then validate response mapping with `mapConnectorResponse` from `@formivue/connectors`, including an empty result.
