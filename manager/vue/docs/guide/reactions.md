# Component reactions

A reaction observes inputs or an event and changes a field property. In the travel request, a business rule shows the contact in Madrid. A separate field reaction makes the contact required. You can change validation without editing the visibility rule.

## Try the travel request

Run `pnpm start:playground` at the repository root. Open the [travel request](http://127.0.0.1:3004/?demo=business&bundle=business), then **Test guide → Explore reactions**. Each button selects a field on the canvas. In its properties, open **Conditions → Visual editor**.

Use the Business or Full extension bundle with the default developer settings. The `profile=business` and `profile=advanced` settings filters hide this control. Light and Standard preserve declarative reactions. Full adds Monaco for JSON editing. Choose [Designer](./preview.md) to start with the €320 Lyon request.

### Madrid contact

In **Preview**, choose Madrid and start the workflow without a contact. Validation stops submission. Enter at least two characters. Keep the initial €320 budget and train to isolate this check. A budget of €500 or more also requires justification.

Inspect **Contact**. The `destination` dependency reads the `city` field. The condition compares its value with `madrid`. The two branches set `required` to `true` and `false` respectively. Returning to Lyon hides the contact and clears the requirement.

### Dependent lists

1. In preview, click **Enable automatic loading · Local offices**. Choose Part-Dieu in Lyon.
2. Switch to Madrid. The **Destination** reaction clears the previous office on value change. The **Office** reaction requests new options after 200 ms. Choose Atocha or Castellana.
3. In **Connectors**, inspect the `offices` GET. The form supplies the `city` parameter. The response contains an `offices` list with `name` as the label and `id` as the value.

The playground simulates this service locally. Changing its URL may send a real request. Enable tracking again in each new session. POST reactions always require an explicit action.

### Line calculations

In **Expense breakdown**, two nights at €95 and three meals at €20 add up to €250. Change the number of nights to three and leave the field. The total reaches €345. Move the hotel down and remove the meals. The remaining €285 belongs to the hotel. The quote and requested budget stay independent of this estimate.

**Subtotal** multiplies `quantity` by `unitPrice` in the current row and rounds to cents. **Total** adds the subtotals. Paste the following into the JSON view of the selected total expression.

```json
{
  "kind": "round",
  "mode": "halfUp",
  "decimals": 2,
  "value": {
    "kind": "aggregate",
    "op": "sum",
    "source": { "kind": "ref", "scope": "field", "path": "expenses.*.subtotal" }
  }
}
```

Use `row` for a cell in the current row, `^.taxRate` for the rate in the parent row and `field` for an absolute path. Only an aggregate accepts `.*.`. Layout columns are omitted from data paths.

## Edit and verify

- In the execution order bar, **←** and **→** select a reaction. **Home** and **End** jump to the first and last. **Alt + ←** and **Alt + →** move the selected reaction. In the tree, use **Alt + ↑/↓** to move a node and **Shift + F10** for its menu.
- Reactions run in the displayed order. Without a target or explicit triggers, they observe reads. With another target, the default events are source field initialization and value changes.
- The tree, JSON and expressions share a draft. Invalid text blocks saving. Correct it or restore the last valid JSON. **Review errors** selects the first invalid reaction. **Save reactions** applies the whole list. **Cancel** discards edits.

In the simulator, open **Reactions**, choose **Madrid trip**, then **Replay offline**. Use this sample to include a mock response.

```json
{
  "values": {
    "city": "madrid",
    "expenses": [
      { "quantity": 2, "unitPrice": 95 },
      { "quantity": 3, "unitPrice": 20 }
    ]
  },
  "responses": { "offices": [{ "label": "Atocha", "value": "madrid-0" }] }
}
```

Check `contact#required`, `office#dataSource` and `expenseTotal#value`. Replay shows reads, the selected branch and before/after values. It flags potential cycles and concurrent writes. Business rules contribute to conflict analysis. Test their execution separately. Replay never sends a request.

## Integrate with Vue

To add the visual dialog to the designer, provide the component before mounting your application.

```ts
import { ReactionEditorKey } from '@formivue-design/formivue-setters'
import { DesignerReactionEditor } from '@formivue-design/formivue-setters/reaction-editor'
import '@formivue-design/structure-editor/styles.css'
import '@formivue-design/formivue-setters/expressions.css'
import '@formivue-design/formivue-setters/reaction-editor.css'

app.provide(ReactionEditorKey, DesignerReactionEditor)
```

[Rendering an exported schema](./json-schema.md#render-a-designer-export) runs local reactions. For remote sources, the host chooses an approved connector, transport and header resolver. Publish only authorized context values on the same form instance.

```ts
import {
  createReactionSources,
  setReactionContext,
} from '@formivue/json-schema'
import { connectorReactionSource } from '@formivue/connectors'

const session = createReactionSources(form, [
  connectorReactionSource(offices, transport, resolveHeader),
])
enableButton.onclick = () => session.run('offices')
cancelButton.onclick = () => session.cancel('offices')
setReactionContext(form, {
  '$context.locale': 'fr-FR',
  '$steps.review.status': 'approve',
})
```

Replace the projection after each decision. A `steps` reference can read `review.status` here. Call `session.dispose()` and `setReactionContext(form)` on teardown. Keep secrets outside the schema and enforce permissions on the server.

[Restricted import](./json-schema.md#import-documents) validates `x-declarative-reactions` with `version: 1` and `entries`. Executable `x-reactions` remain separate and require trusted input. There is no automatic conversion. A project archive also preserves connectors and variants. Ambiguous renames fail with `ambiguous_reaction_path`.

## Run a named reaction from a button

Give the reaction a stable ID. Register `registerReactionActions(registry, form, allow)` from `@formivue/json-schema` on the same form as the [button provider](./actions.md). The optional `allow` callback can limit the field, reaction ID and target. A `reaction.run` step identifies the source field and the reaction ID. If the field is no longer mounted or the ID cannot be resolved, check the target before retrying.

For [approval results](./business.md), update the authorized context after each decision. Keep session secrets out of the replay data.
