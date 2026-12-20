# Edit a tree and its JSON

Run `pnpm start:playground` from the repository root. Open the [order demo](http://127.0.0.1:3004/?demo=structures&bundle=business) to edit a sample order with two parcels. The demo keeps a separate browser save for each profile. Export the project to carry changes to another profile.

## Choose a profile

| Local demo                                                         | Schema and test data | POST editor | Monaco    |
| ------------------------------------------------------------------ | -------------------- | ----------- | --------- |
| [Light](http://127.0.0.1:3004/?demo=structures&bundle=light)       | Yes                  | No          | No        |
| [Standard](http://127.0.0.1:3004/?demo=structures&bundle=standard) | Yes                  | No          | No        |
| [Business](http://127.0.0.1:3004/?demo=structures&bundle=business) | Yes                  | Yes         | No        |
| [Full](http://127.0.0.1:3004/?demo=structures&bundle=full)         | Yes                  | Yes         | On demand |

The regular playground accepts the `bundle` parameter. A [fixed build](./extensions.md) always uses its compiled profile.

## Edit an order

1. In **Data model**, keep **Base model** selected. Search the schema for `quantity`. Select it under `delivery` → `parcels` → `items`. Enter a description and check that it appears in **Schema source**.
2. Remove the last closing brace in the source. The draft stays visible while visual editing pauses. Select **Restore last valid JSON**. Duplicate keys and numbers that would lose precision also block conversion. Schema constraints and UI bindings are checked separately before applying to preview.
3. Open **Test data** and search for `express`. **Absent** means the key has no stored value. Choose `false` from **Use a schema example**. Inspect the root to confirm that `delivery.express` now exists. For manual edits, use **Set test value**.
4. Clear the search and expand `delivery.parcels`. Focus the second array item and press Alt + ↑. The quantity travels with its SKU. The first parcel should now contain `B-20` and `1`.

Use ↑ and ↓ to navigate, → and ← to expand or collapse, and Escape to clear the search. Row menus show the actions available at that position. In Full, click **Monaco** to load the code editor. If loading fails, keep editing in the textarea.

## Compare three local POST requests

In Business or Full, choose **Back to canvas** and open **Connectors**. Select **Order · JSON**. Switch from **Visual JSON** to **JSON source**. The field references appear as quoted variables.

```json
{
  "customer": { "code": "{{account}}" },
  "total": "{{amount}}",
  "tags": ["web", "priority"]
}
```

Enter `ACME-01` for `account` and `40` for `amount` in the test inputs. **Preview** resolves the body without sending it. Choose **Test** and open **Response**. The path `receipt.summary` yields `ACME-01 · 40 € · web · priority` and maps to `note`. To update the form, run the connector in the form preview.

Repeat with **URL-encoded** and **Multipart**. Both contain two parts named `tag`. Move the last part up and repeat the test to see the order change. The demo uses text parts. A multipart file binding requires an upload field and a local file selected for testing.

POST requests to `/__formivue_demo__/order` are simulated in the playground connector panel and form preview. Changing the endpoint can send a real request. The demo route is not an API deployed with the exported form.

## Confirm an order after approval

Open the [approval demo](http://127.0.0.1:3004/?demo=approval&bundle=business) in Business or Full. In **Preview**, click **Start workflow**. The first local POST writes a summary to the order note. At **Manager approval**, you can reload the page, reopen Preview and resume the saved simulation. Click **Approve**. The second POST adds the requester, reviewer and locale to the note without repeating the first request.

Under **Connectors**, open **Confirm order**. The tree and JSON source share the same variables.

```json
{
  "order": "{{$steps.order.value}}",
  "requester": "{{$context.requester}}",
  "reviewer": "{{$steps.review.actor}}",
  "locale": "{{$context.locale}}",
  "total": "{{amount}}"
}
```

The total comes from the form. The summary comes from the mapped result of step `order`, even if the note changed. Use the step ID in the path. Read its outcome via `$steps.order.status`, the workflow name via `$context.workflow` and the active step via `$context.stepId`. Supply sample values when testing a connector in isolation. During workflow execution, a missing variable triggers failure before sending the request.

To try manual review, run the workflow simulator with `{"account":"ACME-01","amount":0}` and approve. Local confirmation returns HTTP 422. Only POSTs to `/__formivue_demo__/order` and `/__formivue_demo__/confirm` are simulated. Saved simulations include mapped results. Use fictional data.

## Reopen a project

In **Data model** → **Project and variants**, choose **Export project**. Import `formivue.project.json` in a separate workspace and review the confirmation before replacing its canvas and drafts. The v1 archive preserves variants, document drafts and stored connector definitions. A legacy POST with parameters keeps its original encoding until you select a custom body. Light and Standard preserve connector definitions without offering their editor.

An incomplete document draft can reopen as text. Temporary connector edits, local files, secret values and tree selection stay outside the archive. Re-enter secrets and reselect files for testing. For third-party projects, follow the [restricted import procedure](./json-schema.md#import-documents).

Next, [configure headers, test response mappings and route an approval](./business.md).
