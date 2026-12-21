# Changelog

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

- 925f3b8: Expose field focus and blur transitions. Record and replay editable delays, pause checkpoints and focus assertions in rule scenarios. Existing steps run without a delay.
- 925f3b8: Expose structural array operations during input notifications. Record and replay simulation steps with per-step assertions and diagnostics while retaining snapshot scenarios.

### Patch Changes

- 925f3b8: Support optional request waits before initial and per-step scenario checks, with timeouts and cancellation. Clear completed loading timers so simulations can distinguish pending work from stale handles.
- 2a83adc: Add a headless engine for declarative business rules and a standalone Vue editor with nested conditions, priorities and custom actions.

  Support validated project extension documents and apply archived rules in the standard designer preview.

  Track rule paths across field renames, moves and data model variants.

  Support row-scoped rules in repeatable fields. Preserve field identities and layout aliases after inserts, moves and removals.

  Support row aggregates in conditions and actions, including per-parent totals and duplicate detection.

  Add arithmetic formulas to rule actions and comparisons, with nested calculations, numeric aggregates and row-scoped field references.

  Support optional decimal places and rounding modes on formulas and numeric aggregates, including nested and row-scoped calculations.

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
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
  - @formivue/shared@3.2.0
  - @formivue/validator@3.2.0
  - @formivue/reactive@3.2.0

## 3.1.1

### Patch Changes

- Bug correction
- Updated dependencies
  - @formivue/reactive@3.1.1
  - @formivue/shared@3.1.1
  - @formivue/validator@3.1.1

## 3.1.1

### Patch Changes

- official 3.1 release with datamodel editing
- Updated dependencies
  - @formivue/reactive@3.1.1
  - @formivue/shared@3.1.1
  - @formivue/validator@3.1.1

Notable changes to `@formivue/core` are recorded here.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.0] - 2026-11-25

### Added

- Add `ArrayField.spliceValue` and `moveValue` to update array values and field addresses without emitting a user input event. ([`6193635`](https://github.com/stefapi/formivue-design/commit/61936356cef37c3642f3c888cfb279293913804d))

### Fixed

- Give the `isDataFieldState` type guard an explicit public return type so its declaration resolves in dependent packages. ([`f6f6651`](https://github.com/stefapi/formivue-design/commit/f6f6651cddcd07209e44c8ad5c6930b3e335fa12))

## [3.0.3] - 2026-11-23

### Added

- Released the headless observable form engine, with field models, validation, lifecycle effects, and array field operations.

[Unreleased]: https://github.com/stefapi/formivue-design/compare/18a74c35863c8d81a5658101656b8912ea7bab3d...main
[3.1.0]: https://github.com/stefapi/formivue-design/compare/8ae97b832cf24cbf950917c87fbcfca6fc900050...18a74c35863c8d81a5658101656b8912ea7bab3d
[3.0.3]: https://github.com/stefapi/formivue-design/tree/8ae97b832cf24cbf950917c87fbcfca6fc900050/manager/core
