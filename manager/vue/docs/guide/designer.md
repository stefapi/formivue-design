# Designer and templates

Run `pnpm start:playground` and open the template gallery. To open a sample directly, append a query below to `http://127.0.0.1:3004/`.

| Project        | Query            | Rule to test                           |
| -------------- | ---------------- | -------------------------------------- |
| Leave request  | `?demo=leave`    | Substitute from 5 working days         |
| Expense report | `?demo=expenses` | Justification from €100                |
| Quality audit  | `?demo=audit`    | Corrective action from 1 nonconformity |

## Test an expense report

1. Open `?demo=expenses`. Select the amount field and inspect its validation settings.
2. In preview, enter 99, then 100. Check when the justification becomes required.
3. Repeat in the [engine demo](./demos.md). Both demos use the projects from `@formivue-design/templates`. The gallery component lives in `@formivue-design/template-library`.

## Edit the canvas

Open [Advanced with Standard extensions](http://127.0.0.1:3004/?mode=advanced&bundle=standard). Press Ctrl+K (⌘K on macOS) outside a text field to search by name or synonym. Use the arrow keys and Enter for quick insertion. Star a component to keep it in Favorites.

Use the eye icon on a palette tile to try the component in isolation. Leave **Include sample data** unchecked for the original template. Check it to insert the localized catalog example. Values you type during the trial stay in the sample. Double-clicking a tile skips this dialog.

Select the inserted field and search its settings. On a TreeSelect, edit nested options under **Data** and enable multiple selection to reveal the selection limit. Keep option values stable when [translating labels](./document-languages.md).

Under **Appearance**, use component styles for the control itself and decorator styles for the surrounding field. Decorator properties govern presentation such as the required mark. Add the actual rule under [Validation](./validation.md). Check the result in [Preview](./preview.md).

Use `?demo=business` to try rules, connectors and workflow simulation with the Business or Full [profile](./extensions.md). Explore variants with `?demo=variants` and live documents with `?mode=live-documents`.

[Edit an order in the tree and in JSON](./structure-editor.md) with `?demo=structures`. Compare local POST formats in Business or Full.

## Business tools

In Business and Full, the **Business** section of the left sidebar groups rules, the simulator, connectors and workflow. On mobile, open **Components** to reveal the sidebar. Badges count configured rules, connectors and workflow steps.

Select **Add a component** to start on an empty canvas. The studio menu contains language, extension profile and trusted JavaScript settings.

See [Connectors and approvals](./business.md) to choose between a reaction, a rule, a click and a workflow step.

### From travel request to ticket

Open the [business demo](http://127.0.0.1:3004/?demo=business&bundle=business) in Business or Full. Use `&legacy=7`, `&legacy=6`, `&legacy=5`, `&legacy=4`, `&legacy=3`, `&legacy=2` or `&legacy=1` for earlier saves.

Use **Version to preview** in the top bar to compare four versions without applying them. **Designer** returns to Camille’s €320 trip to Lyon.

Madrid opens with the budget and an illustration of the Puerta de Alcalá. Paris starts with the itinerary and expenses under the Eiffel Tower. Drafts use the layout of their city.

| Source           | Trip                     | What to check                         |
| ---------------- | ------------------------ | ------------------------------------- |
| Variant · Madrid | Nora, €720               | Local contact and €360 advance        |
| Draft · Madrid   | Six nights, €1,440       | €240 above the policy limit           |
| Variant · Paris  | Hugo by train, €380      | Manager approval only                 |
| Draft · Paris    | Replacement flight, €840 | Flight justification and €420 advance |

To edit a draft, select its variant in **Data model** and open `data.json`. The preview selector leaves the editing selection unchanged. The examples are created only when the workspace is first initialized.

Follow the [buttons and actions guide](./actions.md) to try approval, rejection and correction.

In **Preview**, use **Form language** to switch between English, French and Spanish. Edit the traveller and change the hotel quantity to 3. Expenses stay at €345 when you switch languages. The designer and workflow keep their own language. [How the JSON translations work](./document-languages.md). [Translation workshop](./document-languages.md#translation-workshop).

[Component reactions](./reactions.md) covers the required contact, dependent office list and per-line expense calculations.

1. In **Preview**, choose Madrid, enter a contact and run **Travel quote**. Justify the €720, select services and start the workflow. Approve as Manager and Finance. You can save between decisions and resume the instance.
2. Inspect **Booking & accounting**. The JSON POST maps services to objects, includes the contact for Madrid, calculates the balance and reads the reviewers. The XML ticket uses the booking reference. Accounting receives both references as URL-encoded fields. The final step prepares a text message with the playground locale.
3. Under **Connectors**, open **Reserve trip**. Edit the sample inputs, preview the request and test it. Find `booking.reference` in the response. A €999 booking returns HTTP 409 and routes the workflow to **Travel desk**. At €1,500 the policy lookup and variance rule require Director approval before booking.
4. Attach a file in Preview and run **Submit receipts**. The multipart POST uses a mock Bearer token and API key, masked in the inspector. Only the deposit receipt is mapped. Select the file again after reloading.

The playground simulates all five travel POSTs locally. Changing a URL can send a real request. The message stays in the demo.

## Understand project files

Open **Project JSON files** in the canvas toolbar. The selector identifies the current file. Badges show where it comes from and what powers the preview.

| View     | Contents                                                                                                                           |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Form     | `ui.json` describes components and bindings. `data.schema.json` defines types and validation. `data.json` supplies initial values. |
| Canvas   | Valid edits to `formivue-schema.json` update the canvas directly.                                                                  |
| Business | Edit `rules.json`, `connectors.json`, `workflow.json`, `ruleScenarios.json` and `ruleBindings.json`.                               |
| Form.vue | Edit fields in `<template>` and layout settings in `<script setup>`.                                                               |
| Vue TSX  | Edit the form in `Form.tsx` and apply changes to the canvas.                                                                       |

When the playground starts or imports an archive, **Designer** runs the current canvas even if the project contains an older applied JSON document. Click **Preview** in the top bar to test the displayed version. Choosing another **Version to preview** immediately opens it without changing the project or publishing a draft.

**Now previewing** identifies the active version. Switch versions to compare them or select **Exit preview** to return to the designer.

After editing the files, choose **↻ Reload this source** to load the latest version. An invalid draft leaves the current form and its input values intact. Select **Designer** to return to the canvas. Editing the canvas also switches back automatically.

**Apply to preview** uses all three form files together. A variant or draft can differ from the canvas. **View canvas JSON** shows the generated version without changing the project. On the base without a draft, **Sync from canvas** updates the project and opens the data model if decisions are needed.

**Download project** creates a `formivue.project.json` archive for further editing. **Export canvas** downloads only `formivue-schema.json`.

### Edit the Form.vue component

Open **Vue code → Form.vue**. In the `<template>` block, add a field between `<SchemaField>` and `</SchemaField>`.

```vue
<SchemaStringField
  name="city"
  title="City"
  x-component="Input"
  x-decorator="FormItem"
  :required="true"
  :x-component-props="{ placeholder: 'Paris' }"
/>
```

In `<script setup>`, edit the `layoutProps` JSON object, for example `const layoutProps = {"layout":"vertical"}`. Other declarations and the `v-bind="layoutProps"` binding stay generated. Use plain strings for attributes and JSON values after `:` or `v-bind:`. Function calls, events and dynamic directives are unsupported.

Click **Apply .vue**. The field appears on the canvas and in **Vue TSX**. Rename it in the property panel to update both files. Keep the `key` when moving a field. Omit it and supply a unique name when creating a field.

Each format keeps an independent draft in memory. If another view changes the canvas, copy your edits before discarding a conflicting draft. **Download Form.vue** exports the synchronized version. The host provides data and business services.

### Edit the form in Vue TSX

In **Vue TSX**, add this line between `<SchemaField>` and `</SchemaField>`, then click **Apply TSX**.

```tsx
<SchemaStringField
  name="city"
  title="City"
  x-component="Input"
  x-decorator="FormItem"
  required
/>
```

Change the field title in the visual editor. Return to **Vue TSX** to see the new title and a generated `key`. Keep that key when moving or renaming the field. To duplicate a field, remove the key from the copy and choose a different `name`.

Edit `FormLayout`, nest or reorder field tags and use strings, booleans or JSON values in braces such as `x-component-props={ {"placeholder":"Paris"} }`. Imports, `setup()` and the component wrapper stay generated. Arbitrary JavaScript expressions are rejected. The host provides data and business services.

Drafts stay in memory when switching views. Invalid edits leave the canvas intact. If the canvas has changed, copy your edits before clicking **Discard draft**. Applying TSX updates the canvas. Variants and JSON drafts remain independent.

### Edit business files

In Business or Full, open **Project JSON files → Business**. In `?demo=business`, select **Rules**, change a rule name and click **Apply JSON**. Open the **Rules** visual editor to see the name. Rename the rule there and click **Apply** to update the JSON. Connectors and workflow follow the same steps.

Select **Test scenarios · ruleScenarios.json** to edit the scenario array. Each scenario has a unique `name`, starting values (`input`) and expected results (`expected`). **Apply JSON** validates the array and replays the tests. Run results stay in the simulator.

In **Simulator**, edit a scenario, choose **Save scenario**, then **Apply** to update the file. **Cancel** retains the previous scenarios. Applying `[]` removes all project scenarios without changing the rules.

In **Field bindings · ruleBindings.json**, keep each ID and edit its destination path. For example, change `["field-17", "country"]` to `["field-17", "region"]` if `region` appears under **Canvas paths**. **Apply JSON** redirects all matching rule references and replaces `field-17` with the destination field’s ID. Field names stay unchanged.

Keep one entry per bound field. You can swap two paths, but duplicate paths are rejected. To add or remove a binding, edit the field references in the rules. The file updates when you apply rules or rename a field on the canvas.

**Format** indents the text without applying it. Errors leave the last valid definition in place. Rules use canvas paths even when a variant is selected. Enter connector secrets in the visual editor.

Each business draft stays in memory as you navigate. If a visual editor changes the same file, copy your edits, discard the draft and reapply your changes to the new version. Downloads and archives use applied definitions. Reloading the page or importing a project clears business drafts.

## Choose an export

Keep a project archive to resume editing with its associated documents. Use `formivue-schema.json` for [rendering](./json-schema.md#render-a-designer-export). It contains layout and schema. Register the required components and configure business rules separately in the host application.

For external files, follow the [restricted import procedure](./json-schema.md#import-documents).
