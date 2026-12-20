# @formivue-design/workflow-builder

Edit and simulate sequential circuits and JSON workflow graphs in Vue 3.

## Installation

```sh
npm install @formivue-design/workflow-builder vue@^3.5.0
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue/workflow`.

## Usage

Bind the workflow to a Vue ref and provide a numeric field for branching on the expense amount.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  WorkflowBuilder,
  createWorkflowDocument,
} from '@formivue-design/workflow-builder'
import '@formivue-design/workflow-builder/styles.css'

const workflow = ref(createWorkflowDocument('en'))
</script>

<template>
  <WorkflowBuilder
    v-model="workflow"
    :fields="[{ path: 'expense.amount', type: 'number', label: 'Amount' }]"
    locale="en"
  />
</template>
```

The controlled editor emits a fresh document for each change. Call
`validWorkflowDraft(document, fields)` before applying a draft. The field
catalog supports scalar strings, numbers and booleans. Repeated rows are
outside the scope of this version. Supported locales are English, French
and Spanish.

In the designer toolbar, open **Workflow**. Keep the manager review,
add a finance approval, set its role and choose an amount threshold.
Submit sample JSON to see which steps apply. Approve, reject or return
the request with a comment. A return permits corrections and a new review.
Editing the definition clears the simulation. **Apply** stores only the
definition in the project archive. **Cancel** discards the draft.

## Optional entries

Use the root import above for all features. Select individual entries to
control what the browser loads. Import `@formivue-design/workflow-builder/styles.css`
once for the host.

| Entry         | Public component      | Usage                                                                                                                  |
| ------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/editor`     | `WorkflowEditor`      | Edit a sequential v1 document with `v-model` and `fields`. A v2 document displays a message and keeps its transitions. |
| `/graph`      | `WorkflowGraphEditor` | Supply a v2 `doc`, `fields` and optional `resources`. Handle `update` with the new graph.                              |
| `/simulation` | `WorkflowSimulation`  | Run a validated v1 or v2 `document` independently of the editors.                                                      |

To edit both versions without running simulations, compose the editor with
the graph component. The graph code loads when a v2 draft is displayed.

```ts
import { defineAsyncComponent } from 'vue'
import { createWorkflowBuilder } from '@formivue-design/workflow-builder/editor'

const WorkflowBuilder = createWorkflowBuilder({
  graph: defineAsyncComponent(() =>
    import('@formivue-design/workflow-builder/graph').then(
      (module) => module.WorkflowGraphEditor,
    ),
  ),
})
```

Add the `simulation` option to include an inline simulator. The
[playground composition](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/widgets/workflow-editor.ts)
loads it for valid drafts. The host supplies the execution callback and
optional store. Keep authentication, authorization and durable storage in
the application.

## Editing a graph

Choose **Edit as graph** to convert a valid sequential draft. Version 2
documents open directly in the diagram. Select **Start** or an approval
node, then choose **Connect to…** and select the destination. **Add approval**
creates a linked node. The same buttons work with a keyboard.

Numbered arrows correspond to outgoing links in the inspector. Dashed
lines have a condition. Select the decision, field, comparison and value.
Use the up and down controls to order branches. Give at least one link
in each cycle a pass limit. Backward links start with a limit of one.
Removing a node removes its incoming and outgoing links. Reconnect any
isolated nodes before applying the graph.

Expand **workflow.json** to copy the definition or paste another one and
choose **Load JSON**. Invalid JSON leaves the current graph intact.
The simulator lists each visit in order. Applying a conversion changes the
definition, so keep the previous project to reopen old simulation saves.

## Automatic operations

Pass `resources` to `WorkflowBuilder` with two arrays, `rule` and `connector`,
each containing objects with `id` and `name`. Select a node or **Start**
and insert a **Business rule** or **REST connector**. Choose the resource
in the inspector. Use **Success** and **Failure** to route its outcome.

Supply the `execute` prop to the builder and any standalone
`WorkflowSimulation` to resolve these IDs through the host application.
See [the executor contract](https://github.com/stefapi/formivue-design/blob/main/manager/workflow/README.md#automatic-steps).
The simulator runs automatic operations after submission and decisions.
A store saves each outcome with the latest values. Resuming at an operation
requires **Continue execution** or **Retry step**.

## Starting from a form

Render `WorkflowSimulation` inside a container with class `fv-workflow`.
Pass the workflow as `document` and supply a `readValues` callback that
validates the form and returns a JSON-compatible object or a promise for it.
Reject the promise to block submission. The component calls the callback on
each submission, including corrections, and snapshots the values used to
select the route. It never writes to the source form. Without the callback,
the simulator uses its editable sample JSON. The optional `store` prop uses
the same storage interface as the editor. Pass a synchronous
`restoreValues(values)` callback to enable resuming directly before a new
submission. It receives the saved JSON object after the workflow snapshot
has been checked. Throw before changing the form to reject a restore.

## Saving simulations

With a store, every approval, rejection, return and corrected submission
automatically saves the instance. The first decision uses the entered name
or generates one from the workflow name and timestamp. Resumed instances
keep their name. Each record contains the values from the latest submission or operation,
even if the form has since changed. **Save instance** also lets you save
before the first decision, keep unfinished comments or create a named copy.
If a write fails, the decision remains in memory. Retry manually or save
under a different name if another writer changed the record.

Use **Resume** to continue a saved instance. Reopening requires the same
workflow definition. Apply the definition before leaving the designer.
A changed or invalid save leaves the active simulation intact.

The browser record includes the workflow snapshot, sample input text
and unfinished comment. Use fictitious data. Saves are local to the
browser and designer profile, separate from project exports. Use
**Delete save** to remove a record.

Standalone hosts can supply the optional `simulationStore` prop. Implement
`WorkflowSimulationStore` with synchronous `list()`, `read(name)`,
`write(name, source)` and `remove(name)` operations. Read returns a JSON
string or `null` when absent. Without this prop, simulation stays in memory.

## Additional entry points

- `@formivue-design/workflow-builder/editor` — Edit workflow documents.
- `@formivue-design/workflow-builder/graph` — Render and edit workflow graphs.
- `@formivue-design/workflow-builder/simulation` — Replay workflow scenarios.

## Publishing results to a form

Listen to the `publication` event on `WorkflowSimulation` for the current
submission after transitions and restores. Draft, reset and unmount emit
`undefined`. Keep this host event separate from the localized `snapshot`
used by display components. Filter published values before exposing them
to reactions and enforce authorization in the application.

## Simulation input

The optional `initialValues` object on `WorkflowBuilder` and `WorkflowSimulation` seeds the editable simulator input. A resumed instance uses its saved input. Form preview still reads the submitted form.


## Preview buttons

Listen to `WorkflowSimulation` with `onActions` to receive a binding for the
preview action registry. Release the previous binding when it changes or the
simulator emits undefined on unmount. Supply `readValues` for validated form
values and `execute` for automatic steps. The simulator plays each role locally
and refreshes its current instance. Production hosts supply authenticated actors
and persistence through `registerWorkflowActions` from `@formivue/workflow`.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/workflow-builder) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/workflow-builder) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
