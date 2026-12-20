# @formivue-design/rule-debugger

Vue 3 debugger for the [Formivue rule engine](https://github.com/stefapi/formivue-design/blob/main/manager/rules/README.md).
The host provides a disposable preview component through the default slot.
It must create its own form and engine on mount, pass the supplied callback
to `createRuleEngine({ form, rules, onTrace: props.trace })` and stop the
engine on unmount. Use a fresh copy of the input data for each mount.

## Installation

```sh
npm install @formivue-design/rule-debugger vue@^3.5.0
```

The example creates a form and a rule engine in the host application.

```sh
npm install @formivue/core @formivue/rules
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue/rules-inspector`.

## Usage

Create `TestForm.vue` alongside the component that renders the debugger. Changing the number of days updates the substitute requirement and produces a trace.

```vue
<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { createForm } from '@formivue/core'
import { createRuleEngine, type RuleTrace } from '@formivue/rules'

const props = defineProps<{ trace: (pass: RuleTrace) => void }>()
const days = ref(3)
const form = createForm()
form.createField({ name: 'days', value: days.value })
form.createField({ name: 'substitute' })
const engine = createRuleEngine({
  form,
  onTrace: props.trace,
  rules: {
    version: '1.0',
    rules: [
      {
        id: 'cover',
        name: 'Arrange cover',
        when: { field: 'days', operator: 'gte', value: 5 },
        then: [{ action: 'setRequired', target: 'substitute', value: true }],
        else: [{ action: 'setRequired', target: 'substitute', value: false }],
      },
    ],
  },
})

engine.start()
watch(days, (value) => form.setValuesIn('days', value))
onUnmounted(() => engine.stop())
</script>

<template>
  <label>Days away <input v-model.number="days" type="number" min="1" /></label>
</template>
```

In the parent component, connect the debugger slot to the form.

```vue
<script setup lang="ts">
import { RuleDebugger } from '@formivue-design/rule-debugger'
import '@formivue-design/rule-debugger/styles.css'
import TestForm from './TestForm.vue'
</script>

<template>
  <RuleDebugger v-slot="{ onTrace }" locale="fr" :limit="50">
    <TestForm :trace="onTrace" />
  </RuleDebugger>
</template>
```

In the designer, choose **Rules → Test**. Change a field and expand a rule
to see the condition results, actual reads and selected actions. A rule
whose condition is false can still execute its Else branch. A skipped
predicate was never evaluated. An overridden action shows the winning rule
ID. The panel groups row rules by concrete path.

Select a pass in **Evaluation history** to inspect it while the form remains
live. Choose **Live** to follow the current results again. **Clear history**
keeps current values. **Reset simulation** discards the test form and
remounts the slot. Neither control applies edits to the project.

Enable the optional `traceTools` prop to show the live or historical pass,
return directly to live results, and expand or collapse all visible evaluations.

English, French and Spanish are supported. The inspector keeps 50 passes
by default. Test input may be visible in the panel. The component does
not save traces or send them to an external service.

## Saved scenarios

Choose **Rules → Test → Capture scenario**, give the case a name, review
the input and expected results, then select **Save scenario** and **Apply**.
Use fictitious data. Project storage and exported archives include the
saved inputs and expectations. **Cancel** discards pending scenario edits.

The optional `ScenarioPanel` accepts `scenarios`, `results`, `running`,
`locale` and a `capture` callback. Its `change` and `replay` events let the host
own persistence and execution. The designer reruns the cases after changes
in the visual editor or JSON. **Replay all** also runs them on demand.
Failed cases show the field path and the expected and actual properties.

The designer checks the form after Vue has flushed its updates. Use concrete
canvas paths such as `lines.0.note`. Review the saved JSON if the form's
field names or structure change.

## Interaction sequences

Choose **Rules → Test → Record sequence** to capture the initial state.
Enter or clear values, add rows, move them or remove them. Recording follows
the form's input events. A text field can emit an event for each keystroke.
Use **Stop recording** and expand individual steps to review or edit the
interaction and its expected results. You can remove a step. Give the
scenario a name and choose **Save scenario → Apply**.

The optional `listen(add, failed)` prop on `ScenarioPanel` subscribes to
the simulation and returns an unsubscribe function. Pass its `recording`
event to the debugger's `recording` prop to disable reset while recording.
Each replay uses one form throughout the sequence. A mismatch marks the
step as failed and replay continues. An unavailable field or invalid row
stops that case. Later steps appear as **Not executed**.

A copied row is recorded as an insertion containing a copy of the row data.

## Timing and focus

Recording measures elapsed milliseconds from the start to the first event
and between later events. Expand any step to edit **Delay before step (ms)**.
Zero runs it immediately. Select **Mark pause** during recording to check
the current state after the elapsed interval without changing a field.
**Stop replay** cancels a pending delay. Editing the rules also cancels
the previous run.

Focus and blur steps come from controls that forward those events to their
Formivue field. Check the boolean `active` property to verify focus. Replay
uses the isolated field's focus and blur handlers, including their validation
triggers. It leaves browser focus in the designer. Pointer coordinates are outside these checks.

Hosts can supply a `pause` callback alongside `listen` to capture a timed
checkpoint. Handle the panel's `stop` event by aborting the current replay.

## Waiting for requests

During recording choose **Wait for requests** to update the last step's
expectations once pending requests finish. Before the first interaction
this updates the initial check. The default timeout is 5,000 ms. You can
adjust it during recording or edit it later. The same checkbox is available
on snapshots and individual steps. A checked step keeps its expected values
when replayed. A failed request or timeout reports an error for that case.

The panel takes an optional `waitForRequests(signal)` callback. The designer
observes form and field loading indicators and tracks scoped `fetch` calls
in trusted reactions, including JSON and text body reads. It never replaces
global fetch. For other clients or longer chains, pass the complete promise
to `$trackRequest` in the reaction, or keep the field's `loading` flag set
until updates finish. For example, inside a trusted designer reaction use
`$trackRequest(client.load().then(value => { $self.value = value }))`.
Handle request errors and cancellation in the reaction. A standalone host
using this helper must provide it in the schema scope.

The wait observes work already started. For a debounced request that starts
later, use a delayed pause before the check or track a promise covering the
debounce too. Replaying a trusted reaction may send real network requests.
Use test endpoints and data.

## Simulating external responses

In the trusted designer, open **Rules → Edit → Simulate responses** before
starting **Test**. Add one or more methods and URLs. Choose JSON, text or
a network error, then set the status or error message and response delay.
Capture a snapshot or record a sequence to save these settings with it.
Choose **Wait for requests** for checks that depend on a delayed response.
**Apply** includes the scenarios in project storage and archives. Use
fictitious response data.

Use **Edit scenario** to change its responses. **Try with these responses**
starts a fresh test form with the saved input and simulated routes. The
automatic replay uses each scenario's own routes. HTTP errors resolve with
the configured status and network errors reject. Handle these in the
reaction and assert the resulting form state. An unmatched scoped request
fails the case, even if the reaction handles the rejection.

### Successive responses

Use **Duplicate response** to insert another response after the selected
one. Edit its delay, status, payload or error. Each repeated method and URL
shows its call number. **Move earlier** and **Move later** exchange responses
within that route, leaving unrelated calls in place.

All clients in a preview share the same sequence for a route. Responses
are assigned when requests start, before delays or errors. Resetting the
simulation or replaying a scenario starts each route from its first response.

Choose **After the last response** on the first response of each route.
For a sequence of two responses A and B, the next calls work as follows.

| Setting                            | Calls 1 to 4                                 |
| ---------------------------------- | -------------------------------------------- |
| Repeat the last response (default) | A, B, B, B                                   |
| Restart the sequence               | A, B, A, B                                   |
| Generate an error                  | A, B, then the third call fails the scenario |

The setting stays with the route when you reorder or remove a response.
Use the error mode to detect unexpected retries. It blocks extra calls
locally even when a reaction catches the rejection.

### Browser clients

Trusted simulation reactions can call `fetch`, `window.fetch`,
`globalThis.fetch`, `XMLHttpRequest`, `axios` or `window.axios`.
The Axios instance and its `create()` children use the session transport.
They share routes, delays, pending-request tracking and cancellation with
the simulated form. Axios rejects HTTP errors by default. Fetch resolves
with a status and XHR fires its load event for HTTP responses.
The simulated XHR supports asynchronous requests only.

```js
window.fetch('/lookup').then((r) => r.json())
axios.get('/lookup', { params: { country: 'FR' } })
const xhr = new XMLHttpRequest()
xhr.open('POST', '/save')
xhr.send()
```

Upload and UploadDragger use the preview's injected HTTP transport. Other
Vue materials can call `useHttpTransport()` from `@formivue-design/vue-ui`
and configure a client with its fetch function or XHR constructor.
The designer leaves global browser APIs untouched. An external module
that has already captured its own transport can still contact the network.
Use the injected transport for those clients. This feature is scoped to the
simulation and is not a network sandbox.

Remove all routes to block every request through the simulated transport,
or choose **Use real requests** to disable simulation.

The reusable `RequestMockEditor` works with a `RequestMockDraft`. Use
`editRequestMocks` to load a draft and `readRequestMocks` to parse and
validate the edited responses. The panel emits `simulate` with the selected
scenario so its host can mount an isolated preview.

### External HTTP clients

Pass an array of adapters as the designer playground's `httpAdapters` prop
on `App` or `RulesWidget`. For example, an SDK accepting a custom dispatch
function can use the current scenario's transport.

```ts
import type { SimulationHttpAdapter } from '@formivue-design/rule-debugger'

const inventory = {
  name: 'inventory',
  create({ request, signal }) {
    const client = new InventorySDK({
      dispatch: async (path: string) => {
        const { status, data } = await request({ url: '/api/' + path })
        return { statusCode: status, payload: data }
      },
    })
    signal.addEventListener('abort', () => client.close(), { once: true })
    return client
  },
} satisfies SimulationHttpAdapter

createApp(App, { httpAdapters: [inventory] }).mount('#app')
```

A trusted reaction can call `$clients.inventory.lookup('42')`. A Vue material
can call `useSimulationClient(inventory)` from this package during setup.
It returns undefined outside the simulation or when the adapter is absent.
Use a unique name and synchronously create a fresh client per preview.
The abort signal fires on reset, cancellation, setup failure and close.

`request` accepts a URL in the `url` property alongside fetch options.
It returns status, statusText, Headers and data (JSON or text). HTTP errors
return their status. Network errors reject. Use the context's `fetch`
for binary data or its `XMLHttpRequest` for event-based clients.
Use `track(promise)` to include additional asynchronous SDK processing in
scenario waits. The `mocked` flag is true even for an empty mock list.

Route every SDK call through this context. An SDK that cannot replace its
native transport needs a simulation implementation of its public methods.
Adapters are host code. Project archives contain only scenario data.

### Recording live HTTP responses

In a trusted project, choose **Use real requests** if mocks are enabled.
Select **Record HTTP requests** before **Test**. Real calls, including
writes, run as usual. Recording starts at preview initialization and resets
with the preview. The counters show distinct routes, recorded responses, pending requests and skipped exchanges.

Choose **Capture scenario** after the form settles, or **Record sequence**
and **Wait for requests** at each step requiring an asynchronous result.
**Stop recording** copies the preview's routes into the scenario editor.
Review, edit or remove sensitive data before saving. Saving replays the
scenario with the generated mocks, even when the list is empty. Applying
the changes persists only the reviewed scenario in the project.

The recorder observes the session's fetch and XHR transports, including
Axios and custom adapters routed through them. It keeps method, URL with
query, elapsed milliseconds, status and JSON or text, or a generic network
failure. Repeated routes retain every supported exchange in request start
order, even if responses arrive out of order. Request bodies, headers, URL fragments and raw exceptions are omitted.
Credential URLs and common secret query keys are skipped. Common secret
JSON fields are masked. Other data, especially free text, URLs and form
values, may still be sensitive.

Aborted, binary, invalid or oversized responses are skipped. Limits are
1 MiB per body, 100 responses and 8 MiB of serialized mocks per preview.
Other hosts can use `createHttpRecorder(signal)`, call `begin(method, url)`
before dispatch and finish each exchange with `response`, `xhr`, `error`
or `skip`. Await response capture before reading `snapshot()`.

### Verifying HTTP calls

Choose **Verify HTTP calls** when editing a scenario. The editor copies
the methods and URLs from the current mock list once, including recorded
responses. Edit these expectations independently of the mocked responses.
Adding expectations alone leaves real requests enabled.

- **Exact counts and order** checks dispatch order across all routes. Set
  a count above one for consecutive identical calls. Use separate rows to
  put a different call between them.
- **Exact counts, any order** combines rows for the same method and resolved URL.
- Remove all expected calls to check that no requests occur. Choose
  **Disable HTTP checks** to stop checking calls.

Every dispatch from initialization through the last step counts, including
failed calls and requests cancelled after dispatch. Requests finishing out
of order do not affect the check. Use **Wait for requests** for dependent
asynchronous calls. The report shows expected and actual totals, routes
with differing counts and the first out-of-order call. Only the expectations
are saved to the archive.

### Request details

Expand **Request details** on any expected call. Leave a field blank to
ignore it. Use JSON for each field.

| Field            | Example                        | Comparison                                               |
| ---------------- | ------------------------------ | -------------------------------------------------------- |
| Query parameters | `{"page":"1","tag":["a","b"]}` | Named parameters, including repeated values in order     |
| Request headers  | `{"X-Region":"FR"}`            | Explicitly supplied headers, with case-insensitive names |
| Request body     | `{"id":42}` or `"hello"`       | Exact or partial JSON, or exact text                     |

Under **Body comparison**, choose **Only specified JSON fields** to check
`{"customer":{"country":"FR"}}` even if the request also includes a customer
ID and a timestamp. This setting applies recursively. **Exact match** remains the default.

Two independent options apply to all JSON arrays in one expected body.
**Ignore array order** allows a permutation. **Allow extra array items**
accepts additional elements before, between or after expected items.
Enable both to find the required elements anywhere. Each occurrence
requires a distinct match, including for partial objects. Neither option
changes the order of HTTP calls or query parameters.

Named query checks allow extra parameters. Mock selection still uses the
full URL including the query. Checks apply to each occurrence of a call.
Use separate rows for different payloads. The report identifies the call
and fields in error. Use fictitious data because explicitly entered
expectations are saved in the project.

The preview observes application-provided headers before the browser adds
cookies or other transport headers. Send JSON with a JSON content type.
URL-encoded forms and text-only FormData are compared as objects, with
arrays for repeated fields. File uploads and binary streams are unsupported
for body checks. Request copies are limited to 1 MiB and three seconds.
The live recorder never fills in request headers or bodies automatically.

### Settings per array

In **Request details**, enter the expected JSON body and expand **Settings
per array**. Each array has two independent choices. **Default** follows
the call setting, while **Yes** and **No** override it for that array alone.
For example, ignore the order of `/items` while keeping the order of
`/items/0/steps` strict. The index refers to the first expected item even
if it arrives last. When editing the expected JSON, settings follow matching
items across insertions, moves and removals, including nested changes.
Saving drops settings for removed arrays. New items inherit call defaults.

For identical rows, expand **Edit array elements** under the parent array.
Use the move, duplicate or remove buttons to identify the exact occurrence.
Duplicates start with inherited settings. Raw JSON cannot distinguish
identical occurrences, so the editor matches those in occurrence order.
During text edits, the editor uses the last configured body as its reference,
even when the JSON is temporarily incomplete.

Under **Settings per array**, select **Identification key** to track rows
by a stable field such as `product.sku`. The selector lists text and numeric
fields shared by all rows, including fields inside nested objects.
Use **Add key field** to combine direct and nested fields such as `size`
and `warehouse.code`. A literal property named `product.sku` appears as
`["product.sku"]`. Choose keys for nested arrays in their own settings. Values can repeat in
one field if the complete combination is unique within that array. Each
component must be a nonblank string or finite number on every row.
Choose **Remove field** on an additional selector to simplify the key.
Each nested
array can choose its own key. Its settings and key follow the parent when
you move it. **Automatic** restores the original matching behavior.

When duplicating an identified row, give the copy a new identifier before
saving. Missing or duplicate identifiers trigger a validation message.
Changing an existing identifier starts a new row with inherited defaults.

### Matching received items by key

**Match received items by key** is enabled by default for arrays with
an explicit identification key, including existing saved keys. Clear the
checkbox to keep the key only for editing. Arrays without a key keep
their existing comparison behavior.

For example, identify each line by `product.sku` and `size`. Enable
**Ignore array order** to accept lines arriving in a different order.
Each matched line must still satisfy its expected fields and nested
array settings. **Allow extra array items** accepts other lines with
distinct keys. Missing, invalid or duplicate keys fail the check. The
report points to the expected array or item and hides key values by default.

### Inspecting differences in matched rows

Expand a row in the failed request report to compare its fields. For
example, expected `/orders/0/lines/2` and received `/orders/1/lines/0`
identify the same line after both arrays moved. The table shows paths
relative to that line, missing and unexpected fields, type changes and
value differences. Partial checks ignore extra object fields.

Use **Show values** to inspect scalar previews during a live replay.
Values are hidden by default. Common sensitive names suppress previews,
and long strings are shortened. Serialized reports omit these previews.

### Inspecting missing, extra and duplicate items

Expand **Item differences** in a failed HTTP check. Each affected keyed
array has its own table of expected and received paths. A dash indicates
that the item is absent on that side. Duplicate keys show every received
position together. Missing or invalid keys are listed separately.
Unique extras are omitted when **Allow extra array items** is enabled.
For nested arrays the paths follow the matched parent, even after a move.
For duplicate parents, each occurrence has its own nested comparison.

Select a path in **Item differences** to show or hide its JSON content
during a live replay. Expand multiple paths to compare duplicate occurrences
with the expected item. Replaying closes the previews. Common sensitive
fields appear as `•••` and shortened content is marked with `…`. Other
values, including identifiers, can be visible, so only reveal items in
a trusted setting. Serialized reports have no item previews.

### Comparing duplicate occurrences

In **Item differences**, each occurrence of a duplicate key with an
expected item is listed below the table. **Content matches** means the
occurrence satisfies the expected fields under the active comparison
settings. The duplicate still fails the request check.

Expand **Item content differs** to inspect changed, missing and unexpected
fields, type changes and nested arrays. Select **Show values** to reveal
available scalar previews. Both paths identify the occurrence even if
the parent moved.

### Comparing two received items

Open **Compare received items** for any duplicate group during a live
replay, even if the key has no expected item. Choose **Reference** and
**Compared item** by their received JSON paths. Selecting the other
side's path swaps the two. The first two occurrences are selected by
default and a new replay resets both selectors.

The comparison includes all received fields, even in a partial check.
Missing and extra fields are relative to the reference. **Show values** reveals
available scalar previews until you change the pair. Identical items
still count as duplicates.

For a nested array, choose its identification fields in the expected
body editor and enable **Match received items by key**. The comparison
pairs items by their complete key, including nested fields. A move alone
produces no field difference. If a quantity changes after a move, the
table shows both paths, for example `/lines/0/qty → /lines/2/qty`.
Each deeper array uses the settings of its corresponding expected parent.

Missing or repeated keys are flagged on the affected side. The debugger
does not pair ambiguous items. Arrays without an applicable key use
positions, including when a key is reserved for editing. These diagnostics do not change the scenario's
order checks or its duplicate failure.

### Configuring keys without an expected example

In the request body editor, open **Settings per array** and choose the
parent identification key. For an empty expected array such as `[]`,
use **Set identification key** and enter a field such as `id`.

Open **Nested keys for duplicates** and choose **Add nested array**.
Enter a path relative to one duplicate item, for example `/groups`.
Enter `code` as its key. To identify lines inside every group, add
`/groups/*/lines` and enter `product/sku`. Choose **Add key field**
and enter `size` to distinguish variants. Each `*` stands for an array
index. Use `~1` for a literal slash and `~0` for a tilde.

Save and replay the scenario. **Compare received items** uses these
defaults even for a duplicate identity absent from the expected array.
Explicit keys on expected rows take precedence.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/rule-debugger) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/rule-debugger) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
