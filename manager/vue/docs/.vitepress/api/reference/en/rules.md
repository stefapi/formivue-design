## Define and activate rules

`createRuleRegistry` collects available operators and actions. Pass the corresponding registry to `validateRuleDocument` to check an external document before attaching it to a form. When the editor offers a custom operator, supply the same extension to the engine so it can evaluate it.

`createRuleEngine` sorts rules by descending priority, defaulting to zero. `engine.start` runs an initial pass and responds to value changes and field mounts. `engine.evaluate` runs one pass. A rule in `manual` mode stays out of these passes even when you explicitly call `evaluate()`.

## Check a decision

`engine.available` checks whether an ID denotes an enabled rule. `engine.evaluateRule` computes the decision without applying actions. `engine.applyRule` applies writes and accepts a validity callback. For a check-then-apply button, recheck on click if values changed since preview.

`ruleScope` extracts a repeated context such as `lines.*` for `lines.*.price`. Check dependency visibility with `canReadRulePath`. `engine.stop` unsubscribes. To restore remembered field state, set `restoreStateOnStop` at creation. By default, stopping leaves those changes in place.
