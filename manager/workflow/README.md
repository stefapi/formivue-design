# @formivue/workflow

Run JSON approval graphs or sequential circuits in memory with no Vue dependency.
A workflow starts after the host validates a form. For navigation within
a form, use `@formivue/flow`.

## Installation

```sh
npm install @formivue/workflow
```

## Dependencies

- **Optional peer** — `@formivue/actions@3.1.0` for registering form actions.
- **Installed by npm** — `@formivue/rules`.

## Usage

Submit a travel request and approve it with a manager account. In an application, obtain the actor ID and roles from your authenticated host.

```ts
import { createWorkflow } from '@formivue/workflow'

const trip = createWorkflow({
  version: '2.0',
  name: 'Travel request',
  steps: [{ id: 'review', name: 'Review', role: 'manager' }],
  transitions: [{ from: null, on: 'submit', to: 'review' }],
})

trip.submit('camille', { amount: 320 })
console.log(trip.state.current?.id) // review
trip.decide('review', 'approve', { id: 'ana', roles: ['manager'] })
console.log(trip.state.status) // approved
```

## Document-only hosts

Import `validateWorkflowDocument`, `toWorkflowGraph` and `workflowOperators`
from `@formivue/workflow/document` to validate and convert JSON without
loading the execution engine. Both versions use the built-in operators
from `@formivue/rules/conditions`. The workflow validator rejects wildcard
paths and checks that condition values match the operator.

The package root retains these exports and adds execution and snapshot
restoration. The host authenticates the actor, supplies trusted roles,
authorizes external operations and stores the snapshot.

## Version 2 graphs

The following example sends requests of €500 or more to Finance. Finance
can send the request back to the manager once by choosing **return**.
A second return goes to the requester for correction.

```json
{
  "version": "2.0",
  "name": "Travel",
  "steps": [
    { "id": "review", "name": "Review", "role": "manager" },
    { "id": "budget", "name": "Budget", "role": "finance" }
  ],
  "transitions": [
    { "from": null, "on": "submit", "to": "review" },
    {
      "from": "review",
      "on": "approve",
      "to": "budget",
      "when": { "field": "amount", "operator": "gte", "value": 500 }
    },
    {
      "from": "budget",
      "on": "return",
      "to": "review",
      "when": { "field": "amount", "operator": "gte", "value": 500 },
      "limit": 1
    }
  ]
}
```

Pass the parsed JSON to `validateWorkflowDocument` and `createWorkflow`.
Nodes represent approvals or automatic operations. A transition from `null` selects the
first node on submission. End this group with an unconditional fallback.
For each source and decision, the first matching transition with remaining
passes wins. Put unconditional, unlimited transitions last. Multiple paths
can lead to the same node. If no transition matches, `approve` and `reject`
close the request with their respective outcomes and `return` requests a
correction from the original requester.

Every cycle must contain a transition with an integer `limit` from 1 to 1000.
Each traversal consumes one pass. Submission resets counters. In approval-only
graphs it evaluates all conditions against the supplied values and freezes
their results. In mixed graphs it evaluates conditions up to the next
automatic steps and repeats this process after each operation. Provide every condition field,
even on alternative branches, except for `empty` tests. The graph route
lists visited nodes in order, including repeated visits. Snapshots contain
the condition results and reconstruct counters by replaying the decisions.

## Automatic steps

Use stable project resource IDs in `ref`. The host resolves these IDs and
provides a `WorkflowExecutor`. The engine never opens a network connection.
For example, fetch a quote, calculate the total and send either a failed
quote or a large total for review.

```json
{
  "version": "2.0",
  "name": "Quote",
  "steps": [
    { "id": "load", "name": "Quote", "kind": "connector", "ref": "quote" },
    { "id": "calc", "name": "Total", "kind": "rule", "ref": "total" },
    { "id": "review", "name": "Review", "role": "manager" }
  ],
  "transitions": [
    { "from": null, "on": "submit", "to": "load" },
    { "from": "load", "on": "success", "to": "calc" },
    { "from": "load", "on": "failure", "to": "review" },
    {
      "from": "calc",
      "on": "success",
      "to": "review",
      "when": { "field": "total", "operator": "gte", "value": 500 }
    }
  ]
}
```

After submission or a decision, drive the instance until it reaches an
approval, finishes or stops on an unhandled failure.

```ts
if (flow.state.status === 'automatic') {
  const result = await flow.runAutomatic(values, execute, {
    signal,
    onStep: (_, data) => save(flow.snapshot(), data),
  })
  values = result.values
}
```

The executor receives the step, a detached JSON object and an abort signal.
Read `instance.publication` after a transition or restore to obtain a
detached `WorkflowPublication` for the current submission. It includes
`status`, optional `stepId`, `requester`, `workflow` and `steps`. A draft
returns `undefined`. Select only authorized scalar paths before exposing
these data to form reactions. An actor name in a saved simulation
does not authenticate a user.

The executor receives a fourth argument, `WorkflowExecution`, with `requester`, `workflow`, `stepId` and detached `steps` for the current submission. Each visited step exposes its latest `status` and, for decisions, `actor`. Call `execution.publish(mappedValue)` with a JSON value to make it available as `steps[stepId].value` after success. A failed visit clears that step's value. Resubmission resets the scope.

Published values are persisted in the optional snapshot field `results`. Store only necessary mapped data, never credentials. Legacy snapshots still load. Resume continues from the saved cursor. Use server-side idempotency for interruptions between a remote write and the next durable save.

Return the complete updated values, synchronously or asynchronously. Throw
to follow a failure branch with the previous values. Without a matching
link, success approves the request and failure leaves it in `failed`.
Call `runAutomatic` again to retry explicitly. Cancellation leaves the
interrupted step pending. Save the latest values alongside the snapshot.
Restore uses recorded outcomes, so completed operations are skipped.
Use idempotent requests or server-side deduplication for retries when
remote writes may have succeeded before interruption.

## Version 1 sequential circuits

Use `toWorkflowGraph` to convert a validated sequential definition to a new
graph. Keep the original definition for resuming its existing instances.

```ts
import { createWorkflow, type WorkflowDocument } from '@formivue/workflow'

const document: WorkflowDocument = {
  version: '1.0',
  name: 'Expense approval',
  steps: [
    { id: 'review', name: 'Manager review', role: 'manager' },
    {
      id: 'budget',
      name: 'Budget check',
      role: 'finance',
      when: { field: 'expense.amount', operator: 'gte', value: 100 },
    },
  ],
}

const request = createWorkflow(document)
request.submit('lee', { expense: { amount: 150 } })
request.decide('review', 'approve', { id: 'ana', roles: ['manager'] })
request.decide(
  'budget',
  'approve',
  { id: 'sam', roles: ['finance'] },
  'Checked',
)
console.log(request.state.status) // approved
```

Use `validateWorkflowDocument` to check imported JSON. Every step has a
unique ID, a name and a role. Keep at least one unconditional step.
Conditions use scalar form paths and the built-in `@formivue/rules`
operators `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains` and `empty`.
Use `null` as the operand for `empty`. Missing inputs for other operators
fail submission. Pass validated values, for example `form.values`.

Submission evaluates the route once. Only the current step can accept a
decision from an actor with its role. `approve` advances, `reject` ends
the request, and `return` lets the original requester submit corrections.
Resubmission recalculates the entire route and restarts approvals. State
snapshots include the route, current step and history of actions and comments.

Each call to `createWorkflow` creates an independent session. The host
supplies trusted actor identities and roles. For multi-user use the host
must authenticate users, enforce decisions on the server, serialize
concurrent changes and persist requests and history. The UI simulator
uses sample actors and has no access to real requests.

## Save and resume an instance

```ts
import { createWorkflow, restoreWorkflow } from '@formivue/workflow'

const instance = createWorkflow(document)
instance.submit('lee', { expense: { amount: 150 } })
instance.decide(
  'review',
  'approve',
  { id: 'ana', roles: ['manager'] },
  'Checked',
)
const stored = JSON.stringify(instance.snapshot())

// Load the JSON from the application's trusted store using its request ID.
const resumed = restoreWorkflow(JSON.parse(stored), document)
resumed.state.current?.id // budget
resumed.decide('budget', 'approve', { id: 'sam', roles: ['finance'] })
```

`snapshot()` returns detached versioned JSON containing the definition,
current state, decisions, actors, comments and the route chosen at each
submission. It excludes form values. Store them separately when needed.
The optional second argument of `restoreWorkflow` requires the same
definition. Without it, execution uses the saved definition. Both
`validateWorkflowSnapshot` and `restoreWorkflow` verify the transition
sequence, requester, mandatory approvals, route order and current state.
Restoration itself never evaluates conditions or runs operations.
Approved and rejected requests remain closed.

Validation checks consistency only. A snapshot cannot authenticate its own
history or prove the original inputs. Load it from a trusted source, protect
access to the record and use a revision check when updating shared storage.

## Additional entry points

- `@formivue/workflow/document` — Validate and convert workflow documents without loading execution.


## Form actions

Install `@formivue/actions` to connect one registry per session. Supply a stable
instance, an authenticated actor and a function that validates and reads the form.

```ts
import { createActionEngine } from '@formivue/actions'
import { registerWorkflowActions } from '@formivue/workflow'

const engine = createActionEngine()
const release = registerWorkflowActions(engine.registry, {
  instance: () => session.workflow,
  actor: () => session.actor,
  allow: (step, target) => session.canRun(step.type, target.nodeId),
  readValues: async () => session.validateAndRead(),
  changed: async (state, context, submitted) => {
    await session.runAutomationAndSave(state, submitted, context.signal)
  },
  refresh: async () => session.reload(),
})
```

The example uses application methods on `session`. Recheck permissions and the
stored revision on the server. An in-memory transition precedes `changed`.
If persistence fails, reload authoritative state before accepting another decision.
Call `release()` on teardown. Only the original requester can resubmit a returned
request. The adapter waits for publication before returning `status` and `stepId`.

## Package links

[npm](https://www.npmjs.com/package/@formivue/workflow) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/workflow) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
