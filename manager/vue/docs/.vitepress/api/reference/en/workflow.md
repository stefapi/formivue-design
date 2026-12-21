## Separate definition from execution

`validateWorkflowDocument` checks the definition. A 1.0 sequence follows steps in order. A 2.0 graph selects a transition by event and condition. `toWorkflowGraph` provides a common representation for display. `createWorkflow` creates one request’s state. Use a separate instance per case even when the definition is shared.

`workflow.submit` takes the requester ID and request values. For `workflow.decide`, pass the active step ID, decision and actor with roles. A step that is no longer active or a missing role raises an exception. After a refusal, read the current state before offering another action.

## Pause and resume

`workflow.runAutomatic` delegates a rule or connector step to the host executor. Use its reference to select the operation and forward the cancellation signal. The result contains state and values. Persist both if the step enriched the case data.

`workflow.snapshot` produces a workflow snapshot. `restoreWorkflow` accepts an expected definition as its second argument and rejects mismatched snapshots. When deploying a new workflow version, retain the definition used for active requests or plan an explicit migration.
