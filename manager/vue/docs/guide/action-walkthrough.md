# Rebuild the six travel buttons

Build two action bars from the palette, try requests for €320 and €500, then check the decisions after reopening the project.

Run `pnpm start:playground` at the repository root. Open the [Business exercise without the buttons](http://127.0.0.1:3004/?demo=business&bundle=business&legacy=5) and keep the [finished example](http://127.0.0.1:3004/?demo=business&bundle=business) in another tab. The two versions save their work separately. If you have already edited the exercise, download your project before starting over.

## 1. Share the travel rules

The exercise already contains the `amount` field, the `budget` and `flight` rules and the `manager` and `finance` approval steps. Open **Global actions → JSON** and enter this library if yours is empty. If it already contains actions, add only the `travel.policy` definition to the `actions` list, then apply.

```json
{
  "version": 1,
  "actions": [
    {
      "id": "travel.policy",
      "name": "Travel policy",
      "steps": [
        { "id": "budget", "type": "rules.apply", "rule": "budget" },
        { "id": "flight", "type": "rules.apply", "rule": "flight" }
      ]
    }
  ]
}
```

## 2. Build the two bars

Drop two **Action bar** components at the bottom of the form. Label them **Traveller** and **Manager**. Remove the default commands in each bar and insert three ordinary **Button** components per bar.

Select a button and enter its label. Under **Actions**, remove the initial validation and choose **Add a step**. An empty sequence is a draft. Complete it before applying.

| Bar       | Button              | Steps in order                                                                                                                         |
| --------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Traveller | Check request       | Run a global action `travel.policy` → Validate the form → Condition on `amount`                                                        |
| Traveller | Send for approval   | Run `travel.policy` → Submit for approval                                                                                              |
| Traveller | Resubmit correction | Run `travel.policy` → Resubmit after correction                                                                                        |
| Manager   | Request correction  | Return for correction at `manager`. Add the comment “Please clarify the purpose of this trip.”                                         |
| Manager   | Reject request      | Ask for confirmation “Reject this travel request? This ends the review.” → Reject at `manager` with the comment “Trip not authorized.” |
| Manager   | Approve as manager  | Approve at `manager`                                                                                                                   |

On the first button, select **Budget (€)** (`amount`), the **≥** comparison and the numeric value **500**. Under **If true**, add an **Information** notification saying “Manager and Finance review required.” Use the selection path to return to the condition. Under **Otherwise**, add a **Success** notification saying “Ready for manager review.”

Switch to **Visual editor** to check the order and both branches. In **JSON**, you can replace the generated IDs with those in the [actions guide](./actions.md) to match its traces. The three steps on the first button are `policy`, `validate` and `route`. The notifications are `finance` and `manager`.

**Apply actions** saves one button. Apply before switching buttons. Check that **Global actions** lists three uses of `travel.policy`.

## 3. Check the decisions

In **Simulation**, keep the generated responses for the first button and replace `values` with `{"amount":320}`, then `{"amount":500}`. The trace should change from `route/manager` to `route/finance`. **Replay offline** reuses the scenario. Open **Preview** to exercise the demo workflow.

Keep train and Lyon. Choose **Restart** in the workflow panel between runs.

| Case               | Steps                                                                                           | Expected result                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Approval at €320   | Check, send and approve as manager.                                                             | The request is approved.                                                                   |
| €500 threshold     | Leave the justification empty, then enter “Visit regional office”. Send and approve as manager. | The justification is required. After manager approval the request still awaits Finance.    |
| Correction at €320 | Send, request a correction, change the justification, resubmit and approve.                     | The manager receives the updated value and approves the request.                           |
| Refusal at €320    | Send, reject and cancel the confirmation. Reject again and confirm.                             | The first attempt leaves the request pending. The second ends the review with a rejection. |

## 4. Save and reopen

1. In **Data model**, choose **Generate from canvas**. Review any proposed changes before accepting them.
2. Open **Project and variants → Export project**. Keep `formivue.project.json`. The [project archive](./designer.md#understand-project-files) includes the rules and workflow.
3. Under **Project and variants**, choose **Import project**, then **Open project**. Compare the six `x-actions` sequences and the `x-action-library` with the saved version.
4. In **Preview**, verify that imported actions are disabled. Once you have reviewed the project, choose **Enable actions** and confirm for this preview. Repeat the four cases. Importing again requires fresh permission.

## Choose a profile

| Profile  | Check                                                                                                          |
| -------- | -------------------------------------------------------------------------------------------------------------- |
| Light    | Edit a simple command in the properties panel.                                                                 |
| Standard | Add and reorder steps. Decisions without a workflow are greyed out.                                            |
| Business | Complete the exercise with the rules and workflow.                                                             |
| Full     | Repeat the [exercise with Monaco](http://127.0.0.1:3004/?demo=business&bundle=full&legacy=5) in the JSON view. |

After building the packages, run `pnpm test examples/designer-playground/src/__tests__/action-acceptance.spec.ts` at the repository root to repeat the automated checks.
