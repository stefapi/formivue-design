## Choose the right level of testing

`previewConnectorRequest` builds a preview without invoking the transport. Check the URL, field-derived parameters and missing secrets. `inspectConnector` calls the transport when secrets are available and returns diagnostics including HTTP status. This inspector handles empty 204 or 205 responses without reading JSON.

`testConnector` sends a request without requiring output configuration and returns `status` and `data`. `executeConnector` also validates the output and maps the response. Both functions expect a successful HTTP response with JSON content. If the network test succeeds but execution fails, inspect the output paths.

## Bind the response to the form

`mapConnectorResponse` lets you test a local sample. For a response containing `result.cities`, point `output.path` at that array and supply the label and value keys of each row. In the `options` branch, update the field’s choices. In the `value` branch, write the scalar to `output.field`.

`createConnectorSecrets` holds values in memory for one session. Its key includes the ID, method, URL, header name and scheme. Changing the URL can therefore make a secret unavailable. Pass `connectorSecrets.resolve` to the operation and use `connectorSecrets.clear` when leaving the project.
