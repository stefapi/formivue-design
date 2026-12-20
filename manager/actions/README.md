# @formivue/actions

Read and validate the version 1 JSON contract for Formivue UI actions.
The default entry only depends on the shared expression library. The optional
[form adapter](#form-and-field-actions) uses the Formivue core peer. Reading
a document never dispatches events, contacts a service or changes form data.

## Installation

```sh
npm install @formivue/actions
```

## Dependencies

- **Optional peer** — `@formivue/core@3.1.0` for the `/form` adapter.
- **Optional peer** — `@formivue/connectors@3.1.0` for the `/connectors` adapter.
- **Installed by npm** — `@formivue/shared`.

## Usage

Parse an action document at the boundary of your application. Handle validation errors before passing the result to the [execution engine](#headless-execution).

```ts
import { parseActionDocument, ActionDocumentError } from '@formivue/actions'

export function readActions(json: string) {
  try {
    return parseActionDocument(JSON.parse(json))
  } catch (error) {
    if (error instanceof ActionDocumentError) {
      console.error(error.code, error.path)
    }
    throw error
  }
}
```

Pass the value of `x-actions` to the reader. A UI document stores this key
in `node.field`. A projected schema stores it directly on the field alongside
`x-component`. Omit the key for components without actions.

```json
{
  "version": 1,
  "policy": "drop",
  "events": {
    "click": [
      { "id": "validate", "type": "form.validate" },
      {
        "id": "check-budget",
        "type": "connector.run",
        "connector": "travel-budget",
        "input": {
          "total": { "kind": "ref", "scope": "field", "path": "travelTotal" }
        }
      },
      {
        "id": "confirm",
        "type": "ui.confirm",
        "message": "Confirmer l’envoi de la demande ?"
      },
      { "id": "approval", "type": "workflow.submit" },
      { "id": "notify", "type": "host.emit", "event": "travel.submitted" }
    ]
  }
}
```

## Version 1

`ActionDocument` requires version 1 and at least one event. Each event holds
an ordered, nonempty array of `ActionStep` objects. Supported event names are
`click`, `change`, `select`, `blur`, `submit` and `reset`. The optional concurrency
policy is `drop` by default, with `restart`, `queue` and `parallel` as alternatives.
The reader returns a detached copy without materializing defaults.

Every step requires a unique `id` across the document and a known `type`.
The table lists additional keys. A question mark indicates an optional key.

| Type                                                                                     | Additional keys                                               |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `form.validate`, `form.submit`, `form.reset`, `form.clearErrors`                         | None                                                          |
| `form.patch`                                                                             | `values` (expression map)                                     |
| `field.validate`, `field.reset`, `field.focus`                                           | `field` (path)                                                |
| `field.setValue`                                                                         | `field`, `value` (expression)                                 |
| `field.setState`                                                                         | `field`, `state` (expression map)                             |
| `connector.run`                                                                          | `connector`, `input?`                                         |
| `connector.cancel`, `connector.refresh`                                                  | `connector`                                                   |
| `workflow.submit`, `workflow.resubmit`, `workflow.refresh`, `flow.next`, `flow.previous` | None                                                          |
| `workflow.approve`, `workflow.return`, `workflow.reject`                                 | `step`, `comment?` (expression)                               |
| `flow.goTo`                                                                              | `step`                                                        |
| `reaction.run`                                                                           | `field`, `reaction`                                           |
| `rules.evaluate`, `rules.apply`                                                          | `rule`                                                        |
| `host.emit`                                                                              | `event`, `input?`                                             |
| `host.call`                                                                              | `handler`, `input?`                                           |
| `ui.confirm`                                                                             | `message` (nonblank text)                                     |
| `ui.notify`                                                                              | `message`, optional `level` (info, success, warning or error) |
| `action.call`                                                                            | `action`, `input?`                                            |
| `sequence`, `parallel`                                                                   | `steps`                                                       |
| `condition`                                                                              | `when` (boolean expression), `then`, `else?`                  |
| `try`                                                                                    | `steps` and at least one of `catch`, `finally`                |
| `stop`                                                                                   | None                                                          |

All branches contain nonempty step arrays. Inputs map names to native
`@formivue/shared/expressions` trees, including literals such as
`{"kind":"literal","value":true}`. Resource identifiers use dot-separated
segments matching `[A-Za-z_][A-Za-z0-9_-]*`. Field paths and input names also
accept numeric indices after the first segment. Maximum length is 256 characters.
The reader rejects prototype keys, unknown keys, non-JSON values and strings
containing `{{`. Limits are 100 steps across all events, eight levels of steps,
10,000 JSON nodes and a JSON depth of 64.

An `ActionDocumentError` carries a code and a JSON Pointer relative to the
action document. Validation covers structure and static expression types.
Execution, resource lookup and authorization remain separate responsibilities.
Never put credentials, HTTP headers, actor privileges or executable handlers
in an action document. Use resource identifiers and named host capabilities.

## Headless execution

Create an engine for each open form. Only an explicit call to `dispatch`
runs handlers. The registry starts empty. This example supplies a local
handler and restricts it to a single event name.

```ts
import { createActionEngine, createActionRegistry } from '@formivue/actions'

const registry = createActionRegistry()
registry.register(
  'host.emit',
  (step, context) => {
    console.log(step.event, context.nodeId)
    return { status: 'success' }
  },
  (step) => step.event === 'travel.submitted',
)

const engine = createActionEngine({ registry })
const actions = {
  version: 1,
  events: {
    click: [{ id: 'notify', type: 'host.emit', event: 'travel.submitted' }],
  },
}
const target = { nodeId: 'send-request', event: 'click' } as const
const issue = engine.check(actions, target)
if (!issue) {
  const execution = await engine.dispatch(actions, target)
  console.log(execution.status, execution.results.notify)
}
engine.dispose()
```

### Reusable sequences

Store the following library on the form as `x-action-library`. An action ID
remains stable when its display name changes.

```json
{
  "version": 1,
  "actions": [
    {
      "id": "setCity",
      "name": "Choose a destination",
      "inputs": { "city": "string" },
      "steps": [
        {
          "id": "write",
          "type": "field.setValue",
          "field": "destination",
          "value": { "kind": "ref", "scope": "event", "path": "payload.city" }
        }
      ]
    }
  ]
}
```

Supply the library to the engine alongside the usual capabilities. This example
assumes a form with a mounted `destination` field.

```ts
import { createActionEngine, parseActionLibrary } from '@formivue/actions'
import { registerFormActions } from '@formivue/actions/form'

const library = parseActionLibrary(formProps['x-action-library'])
const engine = createActionEngine({ library })
registerFormActions(engine.registry, form)
await engine.dispatch(
  {
    version: 1,
    events: {
      click: [
        {
          id: 'choose',
          type: 'action.call',
          action: 'setCity',
          input: { city: { kind: 'literal', value: 'Lyon' } },
        },
      ],
    },
  },
  { nodeId: 'lyonButton', event: 'click' },
)
```

Every declared input is required and uses a string, number or boolean.
The callee reads it under `event.payload`. Internal step IDs and results stay
local. The caller can inspect `results.choose.status` and handle failures with
`try`. A local `stop` returns control to the caller. Cancellation propagates
through the call stack.

The library supports up to 100 definitions, eight nested global actions
and 100 expanded steps per activation including call sites and both branches.
The parser rejects duplicates, missing dependencies and recursive calls.
A button referencing an unavailable definition cannot run.

### Confirmations and notifications

Use `registerFeedbackActions` from `@formivue/actions` to connect headless execution
to your application's dialogs. The standard Vue provider installs defaults for
capabilities not supplied by the host.

```ts
import { createActionEngine, registerFeedbackActions } from '@formivue/actions'

const engine = createActionEngine()
const unbind = registerFeedbackActions(engine.registry, {
  confirm: ({ message, signal }) => dialogs.ask(message, { signal }),
  notify: ({ message, level }) => notices.show({ message, level }),
})
```

Here `dialogs` and `notices` belong to the application. Render messages as plain
text. Resolve the question with `true` to proceed, `false` on refusal or
`'stale'` when the underlying data changes. Close pending dialogs when the
signal aborts. Dispose the engine and call `unbind()` at teardown.

Place confirmation before the effect in the same sequence. Parallel siblings
start independently. A refusal cancels the normal branch and still permits
explicit cleanup in `finally`. Notification level controls presentation only.
Use a `catch` branch to explain a failure and `stop` to exit after recovery
when subsequent success steps would be misleading.

### Named application extensions

Use one extension list per session. Give the designer only the catalog and
pass the registry to the engine or to the Vue `FormActionProvider`.

```ts
import {
  createActionRegistry,
  hostActionCatalog,
  registerHostActions,
  type HostExtension,
} from '@formivue/actions'

const extensions: HostExtension[] = [
  {
    type: 'host.call',
    id: 'travel.format',
    name: 'Format an amount',
    inputs: { amount: 'number' },
    outputs: { formatted: 'string' },
    allow: ({ event }) => event === 'click',
    run: async ({ input }) => ({
      formatted: new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
      }).format(Number(input.amount)),
    }),
  },
  {
    type: 'host.emit',
    id: 'travel.message',
    name: 'Display a message',
    inputs: { message: 'string' },
    run: ({ input }) => console.info(input.message),
  },
]
const actionHost = hostActionCatalog(extensions)
const registry = createActionRegistry()
const release = registerHostActions(registry, extensions)
```

This click sequence passes the formatted value to the event listener.

```json
{
  "version": 1,
  "events": {
    "click": [
      {
        "id": "total",
        "type": "host.call",
        "handler": "travel.format",
        "input": { "amount": { "kind": "literal", "value": 129 } }
      },
      {
        "id": "show",
        "type": "host.emit",
        "event": "travel.message",
        "input": {
          "message": {
            "kind": "ref",
            "scope": "results",
            "path": "total.data.formatted"
          }
        }
      }
    ]
  }
}
```

- Declare every required input and output as a flat string, finite number or
  boolean field. Extra inputs are denied. Extra outputs are discarded.
- An event listener runs once per activation of its step. The sequence ignores
  its return value and continues without waiting for a promise. Handle delivery
  errors inside the listener. Use a call when success matters.
- A call receives the resolved input, event, node and optional row identifiers
  and an AbortSignal. Pass the signal to cancellable services. A thrown error
  becomes `host_failed`. Invalid input or output becomes `host_invalid_input`
  or `host_invalid_output`. No exception details are published.
- Use `allow` for synchronous session authorization. Validate sensitive operations
  on the server. Dispose the engine and call `release()` on teardown.

### Capabilities and context

- `register(type, run, allow?)` returns an unregister function. Duplicate
  registrations, unknown commands and overrides of structural steps are
  rejected. Engines fork the supplied registry. Change `engine.registry` to
  add or remove a capability in one session. Closures are shared by reference.
- `check` returns a diagnostic or `undefined`. It validates the document and
  checks all branches of the selected event, including recovery paths.
  The optional synchronous permission predicate must be side-effect free.
  Dispatch repeats permission checks before each command. A missing or
  forbidden capability at startup prevents all commands from running.
- Provide a stable `rowId` for repeated rows. Optional invocation properties
  include a JSON `payload`, external `signal`, authorized expression reader
  `read` and an `isCurrent()` guard for row identity and revision. The engine
  cannot infer host revisions. Check `context.isCurrent()` before writing to
  host state after an await and pass `context.signal` to cancellable services.
- Handlers receive a frozen command and an `ActionContext`. Use
  `context.evaluate(expression)` for a typed scalar and `context.result(id)`
  for a previous outcome. Payloads and returned data are detached, bounded
  JSON snapshots. Only return data and error details suitable for publication.
  Thrown exceptions become a generic failure. No automatic redaction is
  applied to deliberately returned JSON.
- Return an explicit outcome, synchronously or through a promise. Supported
  outcomes are `{ status: 'success', data? }`, `{ status: 'failed', error: { code, message?, field? } }`,
  `{ status: 'cancelled' }`, `{ status: 'skipped' }` and `{ status: 'stale' }`.
  Dispatch returns the final status, results by step ID and an optional
  diagnostic or terminating step ID.

### Control flow and cancellation

Steps run in order until a non-success outcome or `stop`. Conditions evaluate
a boolean expression. Parallel branches see the same prior results and join
in declaration order. Adapters remain responsible for external write conflicts.
A `try` block catches failures and runs its `finally` branch on normal completion,
stop or a business cancellation. External abort and stale revisions suppress
further commands and discard results. Use `context.onCleanup(release)` for
synchronous resource cleanup on every exit, in reverse registration order.

The concurrency key combines node, stable row ID and event. `drop` skips a
duplicate, `queue` waits for prior activations, `parallel` starts independently
and `restart` aborts previous work. A target allows up to 100 pending activations.
`engine.cancel(target)` aborts that target's active and queued requests.
`engine.dispose()` closes the session and prevents further execution.
Cancellation suppresses late results even when a handler ignores its signal.
It cannot undo external side effects that have already occurred.

## Form and field actions

Install the optional peer with `npm install @formivue/core`. Register the adapter
on the engine that owns this particular form. Importing the main package
alone does not load the form runtime.

```ts
import { createForm } from '@formivue/core'
import { createActionEngine } from '@formivue/actions'
import { registerFormActions } from '@formivue/actions/form'

const form = createForm({ initialValues: { destination: 'Paris' } })
form.createField({ name: 'destination', required: true })
const engine = createActionEngine()
const sent: string[] = []
const unregister = registerFormActions(engine.registry, form, {
  onSubmit(values) {
    sent.push(values.destination)
  },
  allow: (step) => step.type !== 'form.reset',
})

const result = await engine.dispatch(
  {
    version: 1,
    events: {
      click: [
        {
          id: 'change',
          type: 'field.setValue',
          field: 'destination',
          value: { kind: 'literal', value: 'Lyon' },
        },
        { id: 'send', type: 'form.submit' },
      ],
    },
  },
  { nodeId: 'send-request', event: 'click' },
)
console.log(result.status, sent) // success, ['Lyon']
engine.dispose()
unregister()
```

- **Permissions.** Registration binds one form. Use the synchronous
  `allow(step, target)` predicate to restrict commands and destinations. Check
  every key of `form.patch` when enforcing per-field permissions. Display and
  edit settings are presentation state. Enforce access policy in the host.
- **Validation.** `form.validate` and `field.validate` use the core validation
  rules. A failed result includes `error.code = 'validation_failed'` and the
  first field path when available. Validation messages remain on the form.
  A change to the values or field graph during validation yields `stale`.
- **Submission.** Only providing `onSubmit(values, context)` enables
  `form.submit`. It validates on every submit, so a separate validation step
  is only useful before other work. Throw or reject on delivery failure.
  Concurrent submissions through this binding fail with `submit_busy`.
  Pass `context.signal` to cancellable transports. Values and responses are
  excluded from the execution report.
- **Reset.** `form.reset` and `field.reset` restore initial values using core
  reset semantics. `form.clearErrors` preserves current values.
- **Writes.** Use registered fields with concrete addresses or data paths,
  such as `lines.0.price`. `field.setValue` and `form.patch` accept scalar
  expressions on individual fields. For references, supply an authorized
  `read` function on dispatch. All patch expressions evaluate before the
  first write. The adapter rejects overlapping paths, aliases of the same
  field and direct replacement of array or object containers. For repeated
  rows, supply a stable `rowId` and an `isCurrent` guard on dispatch.
- **State.** `field.setState` accepts text for `title` and `description`,
  booleans for `required`, `hidden`, `visible`, `disabled`, `readOnly`,
  `readPretty` and `editable`, and the core `display` and `pattern` enums.
  Use at most one setting per display or interaction group.
- **Focus.** Provide `focus(field, context)` when registering the adapter or
  inject a `focus` action into the field. Return `false` if focus fails.
  Hidden, disabled and read-pretty fields cannot receive focus.

## Dynamic parameters

Use expressions as named inputs. For example, register handlers for both commands and have the first return `{ status: 'success', data: { total: 42 } }`. The second receives `context.input.amount === 42`.

```json
{
  "version": 1,
  "events": {
    "click": [
      { "id": "quote", "type": "host.call", "handler": "getQuote" },
      {
        "id": "notify",
        "type": "host.emit",
        "event": "quoted",
        "input": {
          "amount": {
            "kind": "ref",
            "scope": "results",
            "path": "quote.data.total"
          }
        }
      }
    ]
  }
}
```

The engine validates local references before dispatch and resolves each command's inputs before invoking its handler. Read the frozen `context.input` map and optional text `context.comment`. A missing value or invalid expression fails the step. Expressions consume scalar values, so select a leaf such as `quote.data.items.0.price` for structured data.

- `results` exposes a previous step's `status` and `data` within this event. A parallel group exposes its producers after the join. Conditional branches keep their internal producers private. Forward, ambiguous and cross-branch references are rejected.
- `event` exposes `name`, `nodeId`, optional `rowId` and `payload` paths. Inside a catch branch, `error` exposes `code`, `message`, `field` and `stepId` when available.
- Supply an authorized `read` callback for other scopes, including fields, context and workflow `steps`. Local references never fall back to this callback.

## Connector actions

Install the optional peers `@formivue/core` and `@formivue/connectors`. Create one session per form and register a validated catalog before dispatching actions or mounting the Vue provider.

```ts
import { createActionEngine } from '@formivue/actions'
import { createConnectorActions } from '@formivue/actions/connectors'

const engine = createActionEngine()
const session = createConnectorActions(form, {
  transport: fetch,
  resolve: secrets.resolve,
  allow: (connector, target) =>
    target.nodeId === 'calculate' && connector.id === 'quote',
})
session.register(engine.registry, catalog)

const result = await engine.dispatch(
  {
    version: 1,
    policy: 'restart',
    events: {
      click: [
        {
          id: 'price',
          type: 'connector.run',
          connector: 'quote',
          input: { qty: { kind: 'ref', scope: 'field', path: 'quantity' } },
        },
      ],
    },
  },
  {
    nodeId: 'calculate',
    event: 'click',
    read: (ref) => form.getValuesIn(ref.path),
  },
)
```

The catalog must declare `qty` and a mounted output field. For a custom POST body, use the referenced field path as the override key. Supply `readVariable` for explicitly published `$context` and `$steps` paths. Keep URLs, headers and credentials in the host connector configuration. Restrict the catalog and transport to approved destinations.

A successful step writes the mapped output and publishes `price.data.value` or `price.data.options` under the `results` scope. The next step waits for this write. A request failure reports `connector_failed`. Changes to the target, inputs or row identity invalidate pending writes. Use the invocation's `isCurrent` callback for host revisions.

The engine applies the document policy per node, event and row. Across buttons, the newest request for a given field supersedes the older writer even in parallel mode. A host can use `session.run(connector, signal)` for its own trusted manual commands sharing this write protection. This direct API bypasses action authorization. Use `engine.cancel(target)` to abort active and queued actions. Cancellation prevents local publication but cannot undo server work. Dispose both the engine and session when leaving the form.

## Named reactions and business rules

Register the adapters for the active form before mounting the action provider. Pass the same rule engine that owns the form's automatic subscriptions.

```ts
import { createActionRegistry } from '@formivue/actions'
import { registerReactionActions } from '@formivue/json-schema'
import { registerRuleActions } from '@formivue/rules'

const registry = createActionRegistry()
registerReactionActions(
  registry,
  form,
  (field, id) => field === 'amount' && id === 'refresh',
)
registerRuleActions(
  registry,
  ruleEngine,
  (id, apply, target) =>
    id === 'limit' && (!apply || target.nodeId === 'confirm'),
)
```

A `reaction.run` step identifies the source field and the named entry. A `rules.evaluate` step checks a rule without writing. Use its result in a condition. A subsequent `rules.apply` rechecks the rule before applying the selected branch.

```json
{
  "version": 1,
  "events": {
    "click": [
      {
        "id": "update",
        "type": "reaction.run",
        "field": "amount",
        "reaction": "refresh"
      },
      { "id": "check", "type": "rules.evaluate", "rule": "limit" },
      {
        "id": "decision",
        "type": "condition",
        "when": {
          "kind": "ref",
          "scope": "results",
          "path": "check.data.matched"
        },
        "then": [{ "id": "commit", "type": "rules.apply", "rule": "limit" }]
      }
    ]
  }
}
```

## Approval and navigation bindings

Use `registerWorkflowActions` from `@formivue/workflow` with an authenticated
session. Decision commands target the exact human step ID. Read the resulting
`data.status` and `data.stepId` in later steps. A terminal result has a null step ID.

For a page controller, call `registerFlowActions(engine.registry, { flow: () => controller })`.
Optional `allow(destination, target)` and `focus()` callbacks control access and
focus. Successful moves return `data.step`, `data.previous` and zero-based
`data.index`. Dispose the binding with the returned function.

## Checking references during editing

Call `checkActionCalls(document, library.actions)` after parsing both documents
to check global targets and argument names in every event and branch.
Use `renameActionStep(document, oldId, newId)` to return a fresh document
with scoped `results` references updated. Duplicate IDs and ambiguous
references raise `ActionDocumentError`. Both operations are side-effect free.

## Offline simulation and tracing

Use synthetic data only. `createActionScenario` generates responses from
declared step IDs. Confirmations default to cancellation. Choose an outcome
for each external command, including validation, workflow and host calls.

```ts
import { createActionScenario, simulateActions } from '@formivue/actions'

const document = {
  version: 1,
  events: {
    click: [
      { id: 'quote', type: 'connector.run', connector: 'pricing' },
      {
        id: 'copy',
        type: 'field.setValue',
        field: 'total',
        value: { kind: 'ref', scope: 'results', path: 'quote.data.price' },
      },
    ],
  },
}
const scenario = createActionScenario(document)
scenario.values = { total: 0 }
scenario.responses = { quote: { status: 'success', data: { price: 42 } } }
const report = await simulateActions(document, scenario, { visible: ['total'] })
const replay = await report.replay()
```

The example writes 42 to the simulated total. The report contains `trace`,
`effects`, `diagnostics` and the final `status`. Responses use slash-separated
paths such as `group/call/quote`. Pass the same `library` and `event` options
to both functions. Set `initial` to override the reset baseline. Use `row`,
`payload`, `context` and `steps` for the corresponding expression scopes.
Fixture outcomes supply results without running external adapters.

Values are masked by default. Allow only non-sensitive numeric or boolean
destinations in `visible`, including when the value comes from another field.
Strings remain masked. The scenario and replay closure stay in memory.
Serialized reports do not contain the input snapshot or support replay.
For live structural tracing, pass `onTrace` to `createActionEngine`. The
observer receives the run ID, step path, command type, optional target ID,
branch choices and completion status. Use non-sensitive identifiers.

## Restricted imports

Use a separate engine for imported actions. Omit the callback to deny all
commands. The host can allow a narrow subset with a synchronous predicate.

```ts
import { createActionEngine } from '@formivue/actions'

const engine = createActionEngine({
  restricted: true,
  authorize: (step, target) =>
    target.event === 'click' &&
    step.type === 'field.validate' &&
    step.field === 'city',
})
```

Register the adapter separately. Permission alone cannot add a missing
capability or override an adapter denial. Only an explicit `true` grants
access. Granting `action.call` also requires authorizing its nested commands.
The engine checks unused branches too. Dispose the session when changing
projects. This policy covers actions dispatched through this engine.

## Package links

[npm](https://www.npmjs.com/package/@formivue/actions) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/actions) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
