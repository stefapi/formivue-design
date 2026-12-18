# @formivue/workflow

Run a sequential approval circuit in memory with no Vue dependency.
A workflow starts after the host validates a form. For navigation within
a form, use `@formivue/flow`.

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
No conditions are evaluated again until a corrected request is submitted.
Approved and rejected requests remain closed.

Validation checks consistency only. A snapshot cannot authenticate its own
history or prove the original inputs. Load it from a trusted source, protect
access to the record and use a revision check when updating shared storage.
