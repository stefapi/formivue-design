## What a template contains

`projectTemplates` builds leave, expense and audit projects. Its translation callback receives an array containing the English, French and Spanish versions of each label, in that order. Labels default to English. Keep `id` for navigation and use `title` and `description` for display.

Each entry contains `schema`, `rules` and `ruleScenarios`. The schema carries defaults. Mount the schema fields and pass the rules to an engine attached to that same form. Loading only the schema displays controls but leaves threshold-dependent required state unevaluated.

## Test both sides of the threshold

Scenarios start at or just below the threshold. Each then changes the value to cross the threshold in the opposite direction. Compare the target’s `required` property before and after that input. When adapting the threshold, also update scenario inputs and steps.
