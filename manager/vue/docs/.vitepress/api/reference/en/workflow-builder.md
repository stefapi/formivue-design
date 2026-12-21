## Choose the editing mode

`createWorkflowDocument` creates a sequential definition with an initial step and labels for the requested language. Use `WorkflowEditor` to name steps and set roles. For different destinations after approval and rejection, move to `WorkflowGraphEditor` and check transitions starting at submission.

`validWorkflowDraft` checks the definition against available fields and resources. An automatic step references a rule or connector by ID. After copying a project, verify that each reference still resolves before accepting the edited document.

## Simulate workflow outcomes

`WorkflowSimulation` lets you walk through decisions. Test submission, each authorized role, a return and the failure branch of an automatic step. Save the definition emitted by `update:modelValue`. In production, restore each request’s state from its own `@formivue/workflow` engine snapshot.
