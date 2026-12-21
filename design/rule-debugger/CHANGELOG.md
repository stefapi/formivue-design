# @formivue-design/rule-debugger

## 3.2.0

### Minor Changes

- 661a78f: Add a versioned, typed x-actions reader and preserve validated action metadata in UI documents and schemas without executing it.

  Add an opt-in headless action engine with per-session capabilities, typed execution contexts, concurrency policies and cancellation.

  Expose optional form and field handlers at `@formivue/actions/form`. Prevent form and field submission callbacks from running when validation rejects without leaving field feedback.

  Add localized Button, Submit and Reset materials, an opt-in Vue action provider and document reset to the latest loaded revision.

  Add the optional `/actions` designer and runtime family with ButtonGroup, DropdownButton and ActionBar. Each child button keeps its own action bindings when reordered.

  Add a localized Actions section for single button commands, typed field values and validation on blur. Preserve complex sequences and protect drafts against conflicting changes.

  Add the optional `@formivue-design/action-builder` package for nested click sequences, typed field comparisons, parallel steps and error handling. Register it in Standard, Business and Full.

  Support typed expressions, dynamic command inputs and scoped references to earlier action results, event data and caught errors in the action engine and advanced editor.

  Add the optional connector adapter and editor catalog, scoped request cancellation, repeated-click controls and stale response protection for connector actions.

  Support named manual and mixed reactions, explicit rule evaluation without writes and targeted rule application from button actions.

  Connect button actions to authorized workflow transitions and validated navigation within Stepper and Questionnaire.

  Add named application notifications and awaited calls with a serializable designer catalog, typed inputs, explicit result projection and per-session authorization.

  Add action confirmations, typed notifications, localized runtime feedback, button execution states and editable message previews.

  Add form-scoped reusable sequences, typed action calls, transitive capability checks and a global action manager with usage navigation and cycle prevention.
  Synchronize action trees and JSON with optional Monaco, validate archived calls and update field, page and result references on rename.
  Add structural execution traces and an offline action simulator with isolated fixtures, masked field effects, diagnostics and in-memory replay.
  Enforce host authorization for restricted button sessions, validate action metadata locations and nested legacy references, and improve keyboard navigation and status announcements.

- 925f3b8: Add optional evaluation traces, a bounded headless history and a Vue debugger for isolated rule simulations. Inspect conditions, input values, priorities and action effects per row.

  Prevent pending Vue updates from restoring default values for a deleted row.

- 925f3b8: Add validated simulation scenarios, isolated replay and per-field comparison of expected results. The designer stores scenarios with the project and reruns them when rules change.
- 925f3b8: Choose a stable identification key per expected JSON array to preserve nested comparison settings across edits and moves.
- 925f3b8: List missing, extra, duplicate and invalid keyed items in HTTP request reports, including nested array positions.
- 925f3b8: Override order and extra-item checks independently for each array in an expected HTTP body, including nested and root arrays.
- 925f3b8: Allow expected request bodies to ignore array order and accept extra elements independently, while preserving duplicate counts.
- 925f3b8: Combine multiple fields into an identity key for each expected JSON array to preserve nested comparison settings across edits.
- 925f3b8: Compare each duplicate HTTP request item with its expected row and show per-occurrence field differences, including nested keyed arrays.
- 925f3b8: Configure simple or composite nested keys for duplicate comparisons even when the expected array contains no example.
- 925f3b8: Compare two received duplicate items field by field in live HTTP request reports, including nested groups with no expected item.
- 925f3b8: Expose field focus and blur transitions. Record and replay editable delays, pause checkpoints and focus assertions in rule scenarios. Existing steps run without a delay.
- 925f3b8: Check the exact number and optional dispatch order of HTTP calls across a scenario and report missing, unexpected and out-of-order calls.
- 925f3b8: Inspect masked JSON previews of missing, extra and duplicate keyed items in live HTTP request reports.
- 925f3b8: Compare nested arrays by simple or composite identity when inspecting two received duplicate items. Show both paths for changed fields after a move.
- 925f3b8: Pair received JSON array items using explicit identification keys by default. Allow an editing-only override and report missing, duplicate and mismatched items without revealing identifier values.
- 925f3b8: Keep nested array comparison settings with their expected JSON elements during insertions, moves and deletions. Provide explicit controls for identical rows.
- 925f3b8: Use nested object properties in single and composite identity keys for expected JSON arrays. Existing literal key names retain their meaning.
- 925f3b8: Allow each expected HTTP call to check selected JSON fields recursively while preserving exact comparisons by default.
- 925f3b8: Check selected query parameters, headers and complete request bodies in ordered and unordered HTTP expectations. Identify failed fields without logging received headers or bodies.
- 925f3b8: Configure simulated responses per scenario. The designer can return JSON, text, HTTP errors or delayed network failures from trusted reactions without contacting the configured endpoint.
- 925f3b8: Support optional request waits before initial and per-step scenario checks, with timeouts and cancellation. Clear completed loading timers so simulations can distinguish pending work from stale handles.
- 925f3b8: Show field differences between expected and received HTTP request rows matched by key, including nested arrays.
- 925f3b8: Expose structural array operations during input notifications. Record and replay simulation steps with per-step assertions and diagnostics while retaining snapshot scenarios.
- 925f3b8: Expose per-session HTTP adapter factories and Vue client injection for custom SDK transports in live simulations and scenario replays.
- 925f3b8: Capture live HTTP exchanges in an opt-in preview and review generated mock responses before saving scenarios.
- 925f3b8: Record, edit and replay successive responses for a single HTTP route in request order. Each preview starts fresh and repeats the final response for later calls.
- 925f3b8: Choose how each HTTP route handles extra requests after its final response. Repeat the last response by default, restart the sequence or fail the scenario.

### Patch Changes

- 925f3b8: Allow Vue materials to use a host-provided HTTP transport. The designer isolates fetch, window.fetch, Axios and asynchronous XMLHttpRequest calls per scenario, including uploads.
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
  - @formivue/rules-inspector@3.2.0
