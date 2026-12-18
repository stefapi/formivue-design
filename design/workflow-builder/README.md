# @formivue-design/workflow-builder

Edit and simulate a sequential approval circuit in Vue 3.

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

## Saving simulations

The designer offers **Save instance** and **Resume** for named simulations
in browser storage. Save explicitly after each change you wish to keep.
Use another name to keep a separate copy. Reopening requires the same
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
