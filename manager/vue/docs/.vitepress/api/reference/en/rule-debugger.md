## Connect the panel to an evaluation

`RuleDebugger` provides `onTrace` in its default slot. Pass that callback to the engine associated with the form under test. If the panel stays empty, verify that the running instance received the callback and that evaluation occurred after panel mount.

`ScenarioPanel` distinguishes scenarios from computed results. To reproduce an issue, reduce `input` to fields involved in the decision and express the expected effect in `expected`. Replay with a value just across the threshold. This separates comparison errors from target errors.

## Reproduce an HTTP dependency

`RequestMockEditor` prepares mock responses and `RequestExpectationEditor` specifies expected requests. `createHttpRecorder` records calls during the run. Compare outgoing requests before inspecting the mock response. A correct final value can hide duplicate calls or an omitted parameter.
