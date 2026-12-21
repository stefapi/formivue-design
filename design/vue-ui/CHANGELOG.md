# Changelog

## 3.2.0

### Minor Changes

- 1324c01: Add RangeSlider, MultiDatePicker and ColorPicker to the advanced inputs and document contracts. Support multiple numeric thresholds, independent calendar days and optional HEX opacity.
- 1324c01: Add TreeTransfer and TableTransfer to the advanced inputs and document contracts. Support nested options, searchable panels, configurable table columns and local pagination. Export normalizeOptionLabel for accent-insensitive matching.
- 2a83adc: Show formatted totals and grouped subtotals for numeric fields in ArrayTable and ArrayCards. Share numeric summaries with the optional rules engine.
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

- d5d047b: Add independent and virtual tree selection, on-demand branches, period pickers, file previews and ordering, grouped editable rows and column resizing. Add visual choices and step progress. Hosts using AdvancedSources should iterate all six groups to include selection, indicators and journeys.
- 2a83adc: Configure formatting, decimal places and display rounding separately for each total and subtotal in ArrayTable and ArrayCards. Preserve unformatted values for business rules and submission.
- 1324c01: Add MediaUpload with local previews, image cropping, file limits and explicit confirmation. Upload supports manual selection, localized actions and cancellation of removed requests.
- cac8e52: Configure localized numbers, currency amounts and percentages on NumberPicker fields, including editable and read-only repeated rows. Keep form values numeric.
- 925f3b8: Allow Vue materials to use a host-provided HTTP transport. The designer isolates fetch, window.fetch, Axios and asynchronous XMLHttpRequest calls per scenario, including uploads.
- d5d047b: TreeSelect supports accent-insensitive search, removable tags, optional custom values and a leaf selection limit. Multiple selection updates ancestor checkboxes and skips disabled branches during cascading changes.

## 3.1.1

### Patch Changes

- Bug correction

## 3.1.1

### Patch Changes

- official 3.1 release with datamodel editing

Notable changes to `@formivue-design/vue-ui` are recorded here.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.0] - 2026-11-25

### Added

- Localize number formatting and stepper accessibility labels in the number picker. ([`3177279`](https://github.com/stefapi/formivue-design/commit/317727990ff0373f408b67fa0bfb8e503a614698))
- Support `readOnly` in number pickers and select controls. ([`6a3cb36`](https://github.com/stefapi/formivue-design/commit/6a3cb36e18fd19d96526d4c911a58232c032d5b9))
- Export `styles.css` for Tailwind source discovery by consumers. ([`262342f`](https://github.com/stefapi/formivue-design/commit/262342ffcfe1d9f308a6ca1ca24631e2b933e777))

### Fixed

- Forward focus and blur handlers to the number picker input. ([`6193635`](https://github.com/stefapi/formivue-design/commit/61936356cef37c3642f3c888cfb279293913804d))

## [3.0.3] - 2026-11-23

### Added

- Released the shared Vue 3 UI primitives, form controls, tables, and layouts built on Reka UI and Tailwind CSS.

[Unreleased]: https://github.com/stefapi/formivue-design/compare/18a74c35863c8d81a5658101656b8912ea7bab3d...main
[3.1.0]: https://github.com/stefapi/formivue-design/compare/8ae97b832cf24cbf950917c87fbcfca6fc900050...18a74c35863c8d81a5658101656b8912ea7bab3d
[3.0.3]: https://github.com/stefapi/formivue-design/tree/8ae97b832cf24cbf950917c87fbcfca6fc900050/design/vue-ui
