# @formivue/rules-inspector

Keep a bounded history of [rule engine](https://github.com/stefapi/formivue-design/blob/main/manager/rules/README.md) passes in
memory. The inspector needs neither Vue nor a reference to the form.

## Installation

```sh
npm install @formivue/rules-inspector
```

The example imports `@formivue/core` and `@formivue/rules` directly. To run it, declare these packages in your application as well.

```sh
npm install @formivue/core @formivue/rules
```

## Dependencies

- **Installed by npm** — `@formivue/rules`.

## Usage

Attach the inspector before starting the engine to capture the initial pass. Stop the engine and release the subscription when the session ends.

```ts
import { createForm } from '@formivue/core'
import { createRuleEngine, type RuleDocument } from '@formivue/rules'
import { createRuleInspector } from '@formivue/rules-inspector'

const form = createForm()
form.createField({ name: 'amount', value: 120 })
form.createField({ name: 'reason' })
const rules: RuleDocument = {
  version: '1.0',
  rules: [
    {
      id: 'receipt',
      name: 'Require a receipt',
      when: { field: 'amount', operator: 'gte', value: 100 },
      then: [{ action: 'setRequired', target: 'reason', value: true }],
    },
  ],
}
const inspector = createRuleInspector({ limit: 50 })
const unsubscribe = inspector.subscribe(() => {
  console.log(inspector.current, inspector.history)
})
const engine = createRuleEngine({ form, rules, onTrace: inspector.onTrace })
engine.start()

// When the test session ends
engine.stop()
unsubscribe()
inspector.reset()
```

Create one inspector per session. `current` lists the latest evaluations
by rule ID and concrete row path. A field initialization updates just the
visited rows. A full pass replaces the list, so deleted rows disappear.
`history` is newest first. Each entry contains the original pass with a
sequence number and a timestamp in milliseconds. Treat returned entries
as read-only. The default limit is 50 passes.

`clearHistory()` keeps the live results. `reset()` clears both views.
Neither method changes form data. Traces can contain user input. Use
test data and discard the inspector when the simulation ends.

## Regression scenarios

`validateRuleScenarios` checks a JSON array with unique, nonempty scenario
names. `runRuleScenarios` passes a fresh copy of the input to the host's
simulation function for each case. The host provides an isolated form and
returns a map of concrete field paths to observed properties.

```ts
import { runRuleScenarios } from '@formivue/rules-inspector'

const results = await runRuleScenarios(
  [
    {
      name: 'Locked row',
      input: { lines: [{ kind: 'locked' }] },
      expected: { 'lines.0.note': { readOnly: true } },
    },
  ],
  simulate,
)
```

Only listed properties are checked. Use `visible`, `required`, `readOnly`,
a scalar `value` (including null), or `unset: true` for an existing field
with an undefined value. Missing fields fail. Comparisons are exact and
preserve types. The returned results include differences and individual
simulation errors. An optional third argument accepts an AbortSignal to
stop scheduling further simulations.

## Sequential replay

Use `replayRuleScenarios(cases, open, signal)` for a mix of snapshots and
sequences. The host opens an isolated session with the supplied input.
Return `initial` (the first output), `perform(interaction)` (the next
output, optionally asynchronous), and `close()` for cleanup. The inspector
compares the initial expectations and each step in order.

```json
{
  "name": "Lock then unlock",
  "input": { "country": "US" },
  "expected": { "code": { "readOnly": false } },
  "steps": [
    {
      "interaction": { "action": "input", "path": "country", "value": "FR" },
      "expected": { "code": { "readOnly": true } }
    },
    {
      "interaction": { "action": "clear", "path": "country" },
      "expected": { "code": { "readOnly": false } }
    }
  ]
}
```

Array interactions use a concrete array path and a zero-based `index`.
Use `insert` with an `items` array, `remove`, or `move` with a destination
`to`. Check the array's `length` or individual fields like `lines.0.note`.
Differences include the one-based step number for interactions. An exception
from `perform` ends the current case and records its failing step. The session
closes on success, error or cancellation.

## Timing and focus

Steps may specify `delayMs`, a nonnegative integer up to 2,147,483,647.
The inspector waits before calling `perform`. Older steps default to zero.
Aborting the replay clears an outstanding timer and closes the session.
The host handles `focus` and `blur` on a concrete field path and returns
the current state without changing the form for `wait`.

```json
[
  {
    "interaction": { "action": "focus", "path": "country" },
    "expected": { "country": { "active": true } }
  },
  {
    "delayMs": 300,
    "interaction": { "action": "wait" },
    "expected": { "country": { "active": true } }
  },
  {
    "delayMs": 120,
    "interaction": { "action": "blur", "path": "country" },
    "expected": { "country": { "active": false } }
  }
]
```

## External requests

Set `waitForRequestsMs` on a scenario for the initial check or on an
individual step for its check. The value is a positive integer in
milliseconds, up to 2,147,483,647. Omit it for immediate comparisons.
A step's delay runs first, then its timeout covers the interaction and
the wait. The host implements `ScenarioSession.waitForRequests(signal)`
to drain pending work and return a **fresh** output. The inspector owns
the deadline and cancels the wait when the replay is aborted.

```json
{
  "interaction": { "action": "input", "path": "country", "value": "FR" },
  "waitForRequestsMs": 5000,
  "expected": { "city": { "value": "Paris" } }
}
```

A missing adapter, rejected wait or timeout fails that check and ends
the current case. The next scenario gets its own session. The standalone
`awaitScenarioRequests` helper provides the same deadline for recording.

## Simulated responses

A scenario can include `requestMocks`. The inspector validates the array
and passes an isolated copy as the second argument to
`replayRuleScenarios`'s `open(input, requestMocks)` callback. The host must
install its transport before creating fields so initial requests use it too.
The inspector never patches network APIs.

```json
{
  "name": "Paris lookup",
  "input": { "country": "FR" },
  "requestMocks": [
    {
      "method": "GET",
      "url": "/cities?country=FR",
      "status": 200,
      "body": ["Paris"],
      "delayMs": 120
    },
    { "method": "POST", "url": "/save", "status": 503, "text": "Unavailable" },
    { "method": "GET", "url": "/profile", "error": "Offline", "delayMs": 50 }
  ],
  "waitForRequestsMs": 1000,
  "expected": { "city": { "value": "Paris" } }
}
```

Omit `requestMocks` to retain the host's default transport. An empty array
blocks all scoped calls. The designer matches the HTTP method and resolved
URL including the query. Repeat a route in the array to define successive
responses. For example, a polling endpoint can return a pending result,
fail once and then succeed.

```json
[
  { "method": "GET", "url": "/job", "status": 202, "delayMs": 30 },
  { "method": "GET", "url": "/job", "error": "Offline" },
  { "method": "GET", "url": "/job", "status": 200, "body": { "done": true } }
]
```

Create one `createScenarioRequestResolver(mocks, baseURL)` per session and
call the returned function with the method and URL at dispatch. Each route
advances independently in request order, including on errors and cancellation
after dispatch. A fresh session always starts at the first response.
Unmatched calls throw.

Set `onExhaustion` on the first entry of a route to control subsequent
calls. For example, adding `"onExhaustion": "restart"` to the 202 entry
above returns 202 again on the fourth call.

| Mode                   | After the last response                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `repeatLast` (default) | Return the final response for every extra call.                                                  |
| `restart`              | Start again from the first response, cycling indefinitely.                                       |
| `error`                | Throw on every extra call. The designer fails the scenario even if the caller catches the error. |

The policy applies to the whole route, including a route with one response.
Conflicting explicit policies for a single route are invalid. Resolved URL
aliases are checked when the host supplies its base URL.

A response contains either a status (200–599) with optional JSON `body` or
plain `text`, or a network `error` message. HEAD and statuses 204, 205 and
304 require an empty body. The optional `delayMs` runs after the request
starts and counts toward the request wait timeout.

### Checking HTTP calls

Add `expectedRequests` independently of `requestMocks` to check all
dispatches in a scenario, from initialization through its last step.

```json
{
  "name": "Submit then poll twice",
  "input": {},
  "expected": {},
  "waitForRequestsMs": 3000,
  "expectedRequests": {
    "ordered": true,
    "calls": [
      { "method": "POST", "url": "/jobs", "count": 1 },
      { "method": "GET", "url": "/jobs/42", "count": 2 }
    ]
  }
}
```

With `ordered: true`, each count denotes consecutive calls, in list order.
With `ordered: false`, the inspector sums counts by method and resolved URL,
including the query. Missing and extra calls fail both modes. An empty
array expects silence. Omit the setting to skip HTTP checks. HTTP-only
scenarios may use empty field expectations.

The third argument of the `replayRuleScenarios` session factory contains
the optional expectations. When present, create one
`createScenarioRequestCheck(expectedRequests, baseURL)` before mounting the
form. Call its `observe(method, url)` once per dispatch and expose
`requestResult: check.result` on the session. The inspector reads it before
closing. Results include totals, per-route count differences and the first
order mismatch with a one-based position. Sessions without support fail
explicitly. Checking calls does not wait for promises or change transport.

### Checking the content of each HTTP call

Each entry in `expectedRequests.calls` may include independent checks.

```json
{
  "method": "POST",
  "url": "/jobs",
  "count": 1,
  "query": { "tag": ["red", "blue"], "page": "1" },
  "headers": { "X-Region": "FR" },
  "body": { "items": [1, 2], "urgent": false }
}
```

With `query`, check decoded values by key. Additional keys are allowed.
A string expects one value and an array expects all values in that order.
Parameters already in the URL are also checked unless overridden by
`query`. Without it the URL still matches exactly, including its query.
Header names ignore case. Values are trimmed and compared exactly.
Unlisted headers are ignored. By default, the body must match the complete decoded
JSON value, including array order. Object key order is immaterial.
Set `bodyMatch` to `"partial"` alongside `body` to allow extra properties
on objects at every depth, including objects inside arrays. By default arrays retain their exact length and order.
Set `ignoreArrayOrder: true` to match distinct occurrences in any order.
Set `allowExtraArrayItems: true` to allow extra elements anywhere. With
order preserved, expected elements must appear as an ordered subsequence.
Both flags apply recursively to body arrays only and can be combined. Missing keys, different types and unexpected
nulls still fail. Omit `bodyMatch` or set it to `"exact"` for full comparison.
Omit any check to ignore that part of the request.

Hosts pass normalized headers and the decoded body as the third argument
of `observe(method, url, { headers, body })`. Hosts reading body copies
asynchronously can return a promise from `requestResult`. Preserve dispatch
order when forwarding calls. Unordered checks assign each actual call to
at most one expected occurrence, even for overlapping expectations.
`detailMismatches` reports call positions and failed fields without including
observed header or body values in serialized reports.

### Array-specific comparison

An expected call can override either array option using JSON Pointer paths
into its expected body.

```json
{
  "method": "POST",
  "url": "/jobs",
  "count": 1,
  "body": { "items": [{ "tags": ["a", "b"] }], "steps": [1, 2] },
  "ignoreArrayOrder": true,
  "arrayOverrides": {
    "/items/0/tags": { "allowExtraArrayItems": true },
    "/steps": { "ignoreArrayOrder": false }
  }
}
```

Each omitted option inherits the call default independently. Local settings
apply only at their path. The empty pointer selects a root array. Escape
`~` as `~0` and `/` as `~1` in property names. Use `requestArrayPaths(body)`
to enumerate valid targets. Indices always refer to expected elements,
including when a received parent array is reordered.

Use `remapRequestArrayOverrides(before, after, overrides)` for JSON edits.
It matches unchanged occurrences by structural content, then tries
`id`, `key` or `uuid` and content outside nested arrays. For unkeyed
edits in equal-length arrays it can fall back to an unused original index.
If the edit is known, use `reorderRequestArrayOverrides(overrides, path,
indices)`. Each new position maps to an old index or `null` for an insertion.
Only the resulting JSON Pointer settings are persisted.

### Explicit array identity

Set `identityKey` to a single field or an array of two or more distinct
fields. A string is always a literal property name, even if it contains
dots or slashes. For a nested field, use `{"path":["customer","code"]}`.
Each segment is a literal property name relative to a row. Paths traverse
objects only. Configure child arrays separately. For example, an order and
its lines can use different keys.

```json
{
  "body": {
    "orders": [
      {
        "site": { "code": "FR" },
        "number": "A",
        "lines": [{ "product": { "sku": 42 }, "size": "S", "tags": [] }]
      }
    ]
  },
  "arrayOverrides": {
    "/orders": { "identityKey": [{ "path": ["site", "code"] }, "number"] },
    "/orders/0/lines": {
      "identityKey": [{ "path": ["product", "sku"] }, "size"]
    },
    "/orders/0/lines/0/tags": { "ignoreArrayOrder": true }
  }
}
```

The root array uses the empty pointer. Each component must be a nonblank
string or a finite number. Only the complete tuple must be unique
within the array. Numeric and string values remain distinct, including
when identifiers contain separator characters. Changing an identifier creates a new logical row. Removing the
key restores automatic matching. By default, the inspector also pairs received rows
by this key. Set `matchByKey: false` on an override with an `identityKey`
to use that key only while editing.

During comparison every received row needs a valid and unique identity,
including extra rows. Each expected identity must be present. With
`ignoreArrayOrder` disabled, the matched rows must also appear in their
expected relative order. `allowExtraArrayItems` permits additional unique
identities. Paired rows still undergo exact or partial body checks using
the expected row's nested settings. Failure reports can include a JSON
Pointer and an `identityIssue` without exposing identifier values.

For failed bodies, `detailMismatches[].fields[].rows` groups changes by
matched pair. Each group has separate `expectedPath` and `actualPath` JSON
Pointers. Each change has a row-relative `path`, `expectedType`, `actualType`
and a `kind` of `changed`, `typeChanged`, `missing` or `unexpected`. Nested
keyed arrays form their own groups. Unpaired items have no field comparison.
Unordered or extra-tolerant arrays without a matching key are compared as
a whole within a row.

The live result can expose a non-enumerable `preview()` with JSON-formatted
scalar values. Strings are truncated after 256 characters. Common sensitive
field names such as password and token suppress previews for the entire
subtree. This name-based filter cannot detect all confidential data.
JSON serialization retains only the diagnostic metadata.

For keyed array membership failures, `detailMismatches[].fields[].arrays`
groups issues by `expectedPath` and `actualPath` (JSON Pointers to arrays).
Each issue has a `kind`, an optional `expectedIndex` and all corresponding
`actualIndices`, starting at zero. A `missingRow` has no received index.
An `extraRow` has no expected index and is omitted when extras are allowed.
A `duplicateKey` groups every occurrence, even for an otherwise allowed
extra identity. A `missingKey` points to an invalid or incomplete received
key. The serialized report never includes key values. Expected keys must already be
unique and complete when saving the scenario.

Each live array issue can expose a non-enumerable `preview()` returning an
optional `expected` JSON string and an `actual` list of JSON strings in
`actualIndices` order. These snapshots include non-sensitive identifiers.
The inspector replaces sensitive fields and their descendants with
`•••` using the same name filter as scalar previews. It limits each item
to 256 nodes, 16 levels and 256 characters per string, marking omissions
with `…`. Serialized reports keep the paths and indices only.

A `duplicateKey` issue with an expected item has `comparisons` in
`actualIndices` order. Each `ScenarioOccurrenceComparison` contains
`expectedPath`, `actualPath`, `matched`, `rows` and `arrays`. Matching
uses the same body mode and expected-path array overrides as the check.
Each occurrence owns its field changes and nested array diagnostics,
including `wrongOrder` and recursive duplicate comparisons. A matching
occurrence does not resolve a duplicate. Without an expected identity
the issue has no expected-row comparisons.

Every live duplicate issue also offers a non-enumerable
`compareOccurrences(referenceIndex, comparedIndex)`. Pass two distinct
indices from `actualIndices`, including for duplicate keys absent from the
expected body. Invalid pairs return `undefined`. The returned
`ScenarioRowDifference` uses `expectedPath` for the received reference
and `actualPath` for the other received item. An empty `changes` list
means identical content. This comparison checks the full received
structure, including extra fields and items even in partial checks. The inspector compares a selected pair using snapshots
and equality tokens so masking and preview truncation do not hide changes.
Serialized reports omit this live comparison function.

For nested arrays, peer comparisons follow enabled `identityKey` overrides
at the corresponding expected paths. The expected parent identity selects
the next nested override even after moves. The comparison ignores moves
within keyed arrays and uses positions elsewhere, including overrides
with `matchByKey: false`.

For a changed field with different positions, `path` is relative to the
reference and `actualPath` is relative to the compared occurrence. For
one-sided changes, `path` points to the side where the item exists.
`missingKey` and `duplicateKey` identify invalid and ambiguous items on
each side. Their opposite type is `absent`. Only unique identities are
paired. The snapshots use opaque equality tokens for keys.

### Default nested keys for duplicate comparisons

A parent array override with an `identityKey` can define `duplicateKeys`
for peer comparisons, including on an empty expected array.

```json
{
  "body": [],
  "arrayOverrides": {
    "": {
      "identityKey": "id",
      "duplicateKeys": [
        { "path": "/groups", "identityKey": "code" },
        {
          "path": "/groups/*/lines",
          "identityKey": [{ "path": ["product", "sku"] }, "size"]
        }
      ]
    }
  }
}
```

Paths start at the received item and use JSON Pointer escaping with
`*` for each intervening array index. Each path must be unique within
the parent. The inspector validates field definitions without requiring
a sample row. An explicit nested identity takes priority and an edit-only
key disables matching at that path. These defaults affect peer diagnostics
only. They do not change HTTP expectations or the duplicate failure.

## Package links

[npm](https://www.npmjs.com/package/@formivue/rules-inspector) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/rules-inspector) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
