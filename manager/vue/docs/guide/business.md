# Connectors and approval workflows

Start `pnpm start:playground` and open the [Business travel request](http://127.0.0.1:3004/?demo=business&bundle=business). The left sidebar groups the business tools. Use the default endpoints and fictional values. The playground simulates the travel POST routes locally. A different endpoint can send a real request.

## Decide what should trigger the operation

| Goal                             | Start here                     | Example                                                  |
| -------------------------------- | ------------------------------ | -------------------------------------------------------- |
| Keep a field property up to date | [Reaction](./reactions.md)     | Require a local contact in Madrid                        |
| Enforce a policy across fields   | Rules and Simulator            | Request a reason for a budget of €500 or more            |
| Respond to a click               | [Button actions](./actions.md) | Validate, then submit for approval                       |
| Exchange data with a service     | Connectors                     | Map a quote to a form field                              |
| Wait for a decision and resume   | Workflow                       | Route the request from manager to finance before booking |

## Test a request before wiring it to a form

1. Open **Connectors → Reserve trip**. Use the sample inputs to vary the amount and destination. In the visual JSON tree, inspect the service list and the conditional Madrid contact. Switch to JSON source to see how values are bound.
2. Select **Preview** in the connector panel. Inspect the resolved URL, headers and body. This step uses the samples without sending anything.
3. Choose **Test**. Inspect the HTTP status, duration and response. For a successful response, locate `booking.reference`. Select a scalar path for a field or choose a list and its label and value paths for options. You can enter a path manually when the first row lacks a property.
4. Test with €999. The simulated service returns HTTP 409. Inspect the error payload. Mapping suggestions require a successful response.
5. Apply the connector definition. Run it from the form or through the workflow to observe the mapped result. A panel test leaves the running form unchanged.

## Prepare headers and bodies

Use a Bearer token for the Authorization header or a named header such as `X-API-Key` for a service key. Mark sensitive values as secrets. The host supplies them for the session. Re-enter them after reopening a project. The inspector masks known credentials, but a response may still contain private data.

| Body        | Travel example | Check                                                                               |
| ----------- | -------------- | ----------------------------------------------------------------------------------- |
| JSON        | Booking        | Map each service to an object and inspect optional properties.                      |
| XML         | Ticket         | Check the reference returned by booking.                                            |
| URL-encoded | Accounting     | Verify both booking and ticket references.                                          |
| Text        | Final message  | Check the workflow context language.                                                |
| Multipart   | Receipts       | Select a local file again after reload. Let the browser set the multipart boundary. |

Use the [order exercise](./structure-editor.md) to compare the tree and source, move repeated parts and test the same inputs in several formats.

## Follow an approval across requests

New workflows open as graphs. Existing sequential documents retain their steps. Open the [order approval demo](http://127.0.0.1:3004/?demo=approval&bundle=business), start the workflow in Preview and pause at manager approval. Resume the saved simulation after reloading, then approve. The confirmation uses these independent inputs.

| Body input            | Origin                             |
| --------------------- | ---------------------------------- |
| `amount`              | Submitted form data                |
| `$context.requester`  | Requester supplied by the workflow |
| `$steps.order.value`  | Mapped order result                |
| `$steps.review.actor` | Person who recorded the review     |

Use step IDs in expressions. Supply sample context and results for isolated tests. A missing scoped value stops resolution before dispatch. Try an amount of zero in the simulator to exercise HTTP 422 and manual review.

Editing a workflow definition clears its simulation. Save the simulation separately if you need to resume it. A project archive carries the applied definition. The host owns session credentials, transport authorization and durable approval records.

## Integrate the packages

Use `@formivue/connectors` to prepare requests and map responses, and `@formivue/workflow` to run approvals. The optional Vue editors are `@formivue-design/connector-builder` and `@formivue-design/workflow-builder`. Supply an authorized transport to enable tests. Review the [import policy](./json-schema.md#import-documents) before enabling [actions](./actions.md) on an external project.
