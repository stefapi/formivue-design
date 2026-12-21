## Read a trace in context

`createRuleInspector` takes a positive integer limit, defaulting to 50. Connect `ruleInspector.onTrace` to the engine’s `onTrace` option before starting. History puts the latest pass first. It counts passes, each of which can contain several rule evaluations.

`current` represents current results by rule and row. A field mount may concern a single row while a full pass replaces the current view. To explain why a delivery field became required, locate the row, inspect the condition read and compare it with the action recorded in that pass.

## Isolate two runs

`ruleInspector.clearHistory` removes past passes but retains current results. `ruleInspector.reset` clears both. Use the former to inspect the next click and the latter to change projects. The function returned by `ruleInspector.subscribe` removes the UI listener. Stop the engine too if the scenario owns its instance.
