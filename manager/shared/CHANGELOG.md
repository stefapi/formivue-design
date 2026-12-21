# Changelog

## 3.2.0

### Minor Changes

- 2a83adc: Show formatted totals and grouped subtotals for numeric fields in ArrayTable and ArrayCards. Share numeric summaries with the optional rules engine.
- 2a83adc: Filter repeated rows for footer calculations using all or any conditions. Apply the same selection to displayed totals, grouped subtotals and rule references.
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

- 2a83adc: Distribute rounding differences across grouped sums in tables and cards using largest remainders, proportional allocation or a designated subtotal. Each sum can inherit the list setting, choose its own method or opt out.
- 2a83adc: Configure formatting, decimal places and display rounding separately for each total and subtotal in ArrayTable and ArrayCards. Preserve unformatted values for business rules and submission.
- 2a83adc: Choose row or final rounding independently for each total and subtotal. Rounded business rule references use the same stage as the displayed calculation. Existing configurations retain final rounding.
- 2a83adc: Use configured totals and grouped subtotals as numeric sources in rule conditions, actions and formulas. Support current-row groups and explicit group keys.
- 2a83adc: Choose raw or rounded values for totals and raw, rounded or adjusted values for subtotals in conditions, formulas and actions. Read the signed rounding adjustment directly with `footerValue: "adjustment"` on a subtotal. Rounded subtotal references now read the value before distribution. For legacy standalone rules, use `upgradeLegacySubtotalValues` to preserve the displayed subtotal. The designer upgrades saved projects automatically.
- 2a83adc: Choose between aggregating rows and summing rounded subtotals for grouped lists. Override the list default for individual calculations and use the same totals in business rules.
- 2a83adc: Configure separate filters for each numeric field's total and grouped subtotals. Existing calculations inherit the list filter. Rule references follow the same selection as the displayed footer.
- 2a83adc: Add ordered, independently filtered totals and subtotals on the same numeric field. Select calculations by stable ID in conditions, actions and formulas.
- 2a83adc: Optionally display signed rounding adjustments beside subtotals in grouped tables and card lists, using each calculation's number format. Each primary or named sum can inherit the list default, show the adjustment or hide it independently.

### Patch Changes

- @formivue/path@3.2.0

## 3.1.1

### Patch Changes

- Bug correction
- Updated dependencies
  - @formivue/path@3.1.1

## 3.1.1

### Patch Changes

- official 3.1 release with datamodel editing
- Updated dependencies
  - @formivue/path@3.1.1

Notable changes to `@formivue/shared` are recorded here.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.0] - 2026-11-25

Version aligned with the [Formivue 3.1.0 release](../../CHANGELOG.md#310---2026-11-25).

## [3.0.3] - 2026-11-23

### Added

- Released shared utilities for nested paths, cloning, merging, and value checks.

[Unreleased]: https://github.com/stefapi/formivue-design/compare/18a74c35863c8d81a5658101656b8912ea7bab3d...main
[3.1.0]: https://github.com/stefapi/formivue-design/compare/8ae97b832cf24cbf950917c87fbcfca6fc900050...18a74c35863c8d81a5658101656b8912ea7bab3d
[3.0.3]: https://github.com/stefapi/formivue-design/tree/8ae97b832cf24cbf950917c87fbcfca6fc900050/manager/shared
