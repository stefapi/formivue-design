# @formivue/rules-inspector

## 3.2.0

### Minor Changes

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
- 925f3b8: Record, edit and replay successive responses for a single HTTP route in request order. Each preview starts fresh and repeats the final response for later calls.
- 925f3b8: Choose how each HTTP route handles extra requests after its final response. Repeat the last response by default, restart the sequence or fail the scenario.

### Patch Changes

- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [661a78f]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [925f3b8]
- Updated dependencies [2a83adc]
- Updated dependencies [ee99759]
  - @formivue/rules@3.2.0
