# Buttons and actions

In the travel request, **Check request** validates a draft and tells the traveller who needs to approve it. **Send for approval** takes a snapshot and starts the workflow. The manager can then approve, reject or request a correction.

[Rebuild the six travel buttons from the palette](./action-walkthrough.md)

For the steps below, choose **Designer** in [the preview selector](./preview.md). The Madrid and Paris snapshots start with different values and can trigger additional checks.

## Try three outcomes

Run `pnpm start:playground` at the repository root. Open the [Business demo](http://127.0.0.1:3004/?demo=business&bundle=business) or [Full with Monaco](http://127.0.0.1:3004/?demo=business&bundle=full). Select **Preview**, keep Lyon, train and €320, then scroll to **Traveller** and **Manager**. The playground simulates both roles. Buttons become available as the workflow progresses.

If you restored a saved project, inspect its actions before choosing **Enable actions**. Use `&legacy=5` for the [exercise without buttons](./action-walkthrough.md).

| Outcome    | Steps                                                                                                                                                | What to check                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Approval   | **Check request → Send for approval → Approve as manager**                                                                                           | The check announces the route. Approval ends the workflow at €320.                     |
| Rejection  | **Send for approval → Reject request**. Cancel, then repeat and confirm.                                                                             | Cancelling leaves the request pending. Confirming records the rejection.               |
| Correction | **Send for approval → Request correction**. Enter “Annual customer meeting” in **Justification**, then **Resubmit correction → Approve as manager**. | The history retains the return and the submitted values include the new justification. |

Use **Restart** in the workflow panel between runs. Now set the budget to €500. Enter a justification of at least five characters. **Check request** announces the additional review. Manager approval hands the request to Finance. Continue in the workflow panel to try the [booking and ticket connectors](./designer.md#from-travel-request-to-ticket).

The form language changes button labels. Workflow controls, confirmation text and notifications use the playground language selected when the example was created.

## Find an action

Select a button and expand **Add a click action** in its properties. Pick a category or enter multiple search terms such as `apply rule`. Search ignores accents and supports identifiers like `workflow.approve` and aliases like `API`. Disabled actions explain what is missing. **Approve** requires a workflow with an approval step.

The catalog appends a step directly in the panel. In Light, **Replace action** edits a single command. Editing a sequence requires the ActionBuilder extension.

## Edit a sequence in the panel

On **Check request**, select **Edit** under the condition and change the threshold from 500 to 800. **Cancel** restores the original threshold. Try duplicating the validation step, moving the copy with the arrows and removing it. With focus on a step control, press **Alt + ↑** or **Alt + ↓** to reorder the step.

If another step uses a result, update that reference before removing the producer or moving it after its consumer. You cannot apply an empty sequence. **Apply actions** saves the entire draft in one history entry.

## Switch between properties, the tree, JSON and simulation

On **Check request**, edit the threshold in **Properties**, then open **Visual editor** to find the same condition in the tree. Change its value in **JSON** and return to **Properties**. The panel shows the new value. The editor follows the step by its ID even if you move it. Removing the step returns the selection to the root.

- **JSON** keeps the last valid text. Fix an error or restore that text to unlock the other views.
- **Simulation** tests the draft, including pending global definitions. Your scenario inputs are still there when you return to this view. Run the simulation again after editing.
- **Apply actions** saves everything together. **Cancel** discards the draft across all views. If the button or library changed elsewhere, copy any edits you want to keep and reopen the editor to load the current version.

The button runs the click sequence. Any other events already in the JSON are read-only. For validation on focus loss alone, use **Trigger and shortcuts**.

## Use the keyboard

Focus a step control in the summary or sequence. **Alt + ↑** and **Alt + ↓** move the step within its branch. The editor announces its new position to screen readers. After removal, focus moves to the next step, the previous step at the end of the list, or the add control when the branch is empty.

In the view switcher, use **←** and **→** to move between available views, **Home** or **End** to reach either end and **Enter** or **Space** to open the focused view. Use **Tab** to reach the editor controls.

Apply the draft before selecting another button on the canvas. Switching buttons discards unsaved edits.

## Choose a target and calculate a value

The panel and tree share the same controls for each step. Filter long lists by name or ID. Search ignores accents. If a target disappears, its ID remains visible. Choose another target or remove the step before applying. When switching connectors, host functions or global actions, inputs with matching names are retained. The draft drops inputs missing from the new definition. Check the expected type of each parameter before applying.

To calculate a numeric field, add **Set the value of**, choose the field and select **Use an expression**. In the variable picker, look for a numeric output from a previous call. Only results available on the current branch can be used. **Use a fixed value** returns to direct entry.

To make a field conditionally required, choose **Require field** and then **Use an expression**. Select a boolean variable or build a comparison. You can add another compatible property such as the title. The editor excludes conflicting settings such as `visible` and `hidden` on the same step.

## Nest conditions and reuse an action

In the properties of **Check request**, click **Otherwise** and add a condition. Open **If true** in the new condition to add a step that runs only when the first condition is false and the second is true. Use the path at the top of the panel to return to the first condition. The number beside each branch gives its step count.

You can also open a sequence, a parallel group or an error handling branch. Click a diagnostic to jump to the step that needs attention. The panel shows the limits of eight levels and 100 steps across all events on the button.

- To reuse a global action, add a call, select the definition and fill in the parameters. These values apply to this call only.
- To change shared behaviour, review the saved direct and indirect usages and choose **Edit shared definition**. The target list excludes actions that would create a cycle.
- To create an action from the current branch, choose **Create and call a global action**. **Keep in draft** stages the definition and inserts its call in the branch.

**Apply actions** saves the button and changed definitions in one history entry. **Cancel** in the panel discards both.

## Edit and replay a button

1. Open **Test guide → Explore button actions → Inspect check**. In the properties panel inspect both branches under `amount ≥ 500`. Choose **Advanced actions** to edit the click sequence. The summary remains available without this extension.
2. Open **JSON** to inspect `x-actions`. An invalid edit stays local. Restore the last valid JSON to return to the visual editor. **Apply** commits the draft.
3. In **Simulation**, keep the generated responses and set `values` to `{"amount":320}`. Run **Simulate**. The trace visits `policy/budget`, `policy/flight`, `validate` and `route/manager`. Try 500 to reach `route/finance`. **Replay offline** reuses the same input snapshot.
4. To test failure, replace the `validate` entry in `responses` with `{"status":"failed","error":{"code":"validation_failed"}}`. The branch no longer runs. Simulation uses fixtures for rules, validation, decisions and remote operations. Use synthetic data only. Field changes are masked by default.

Open **Global actions** to find `travel.policy` and its three callers. Its two `rules.apply` steps update budget and flight requirements. The definition lives in `ui.form["x-action-library"]`. Each button keeps its own `field["x-actions"]` in the UI document. Here is the click sequence for **Send for approval**.

```json
{
  "version": 1,
  "events": {
    "click": [
      { "id": "policy", "type": "action.call", "action": "travel.policy" },
      { "id": "send", "type": "workflow.submit" }
    ]
  }
}
```

## Connect a trusted form to Vue

This excerpt extends an existing [designer integration](./designer.md). Keep the Business profile’s materials in `SchemaField`, including `ActionBar`. Pass the compiled `schema` and the original UI library together. In Vue’s setup, use one registry per mounted form. The application supplies the form, its rule engine, the workflow instance, the authenticated actor and a `publishTransition` callback to persist the decision and process automatic steps.

```ts
import { onUnmounted } from 'vue'
import { createActionRegistry, type ActionInvocation } from '@formivue/actions'
import { registerRuleActions } from '@formivue/rules'
import { registerWorkflowActions } from '@formivue/workflow'
import { FormProvider } from '@formivue/vue'
import { FormActionProvider } from '@formivue-design/formivue-runtime'

const registry = createActionRegistry()
const removeRules = registerRuleActions(registry, ruleEngine)
const removeWorkflow = registerWorkflowActions(registry, {
  instance: () => workflow,
  actor: () => session.actor,
  async readValues() {
    const snapshot = JSON.stringify(form.values)
    await form.validate()
    if (snapshot !== JSON.stringify(form.values)) {
      throw new Error('values_changed')
    }
    return JSON.parse(snapshot)
  },
  changed: publishTransition,
})
const read: ActionInvocation['read'] = (ref) =>
  ref.scope === 'field' && ref.path === 'amount'
    ? form.getValuesIn('amount')
    : undefined

onUnmounted(() => {
  removeWorkflow()
  removeRules()
})
```

```vue
<template>
  <FormProvider :form="form">
    <FormActionProvider
      :registry="registry"
      :library="ui.form['x-action-library']"
      :read="read"
    >
      <SchemaField :schema="schema" />
    </FormActionProvider>
  </FormProvider>
</template>
```

The reader exposes only the budget to the condition. Submission and resubmission validate the full JSON snapshot. If values change during validation, ask the traveller to submit again. Keep workflow state reactive so the available decisions follow the current step. Verify the actor, values and transition on the server before accepting a decision.

For imported forms, add `restricted` to `FormActionProvider`. Actions are denied by default. Supply a synchronous `authorize(step, target)` via `:authorize` to allow reviewed operations only. Check the entire sequence, including shared actions. Keep permissions in the host and use the [extension registry](./extensions.md) to expose only the required capabilities.
