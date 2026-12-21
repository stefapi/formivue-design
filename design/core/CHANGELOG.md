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

- 3aba898: Configure form languages in the properties panel and edit local model and UI translations with a shared Vue dialog and draft API.

  Translate visible component settings from inline buttons or the Translations section. Expose reaction path resolution for identifying controlled properties.

  Edit multilingual schema titles and descriptions from field settings. Filter incomplete translations by language in the model tree. Add a badge slot and a node predicate to StructureTree.

  Preview effective translations and their origins across UI and data schemas, references, allOf and fallback locales. Navigate to local definitions and keep registered external resources read-only.

  Translate named oneOf choices and nested field or component options in a shared multilingual matrix. Keep translations with their options during reordering and deletion.

  Translate grouped column headers and preview titles inherited through row bindings. Render nested headers in DataTable and TableTransfer and preserve leaf bindings when renaming fields.

  Synchronize translation edits across the canvas, JSON documents and preview in one history step. Protect pending drafts and propagate UI removals to variants.

  Review translation coverage across each form, filter by language, origin and state, and open the matching property or its local definition.

  Edit filtered translations in bulk, exchange UTF-8 CSV files and preview direct and inherited changes before committing one undoable batch.

  Move keyboard focus to the translation search, bulk editing and review headings, then back to the available toolbar action. Add a guided travel translation workshop and bilingual instructions.

### Patch Changes

- Updated dependencies [661a78f]
- Updated dependencies [3aba898]
  - @formivue/json-schema@3.2.0
  - @formivue-design/shared@3.2.0
  - @formivue/path@3.2.0
  - @formivue/reactive@3.2.0

## 3.1.1

### Patch Changes

- Bug correction
- Updated dependencies
  - @formivue-design/shared@3.1.1
  - @formivue/json-schema@3.1.1
  - @formivue/path@3.1.1
  - @formivue/reactive@3.1.1

## 3.1.1

### Patch Changes

- official 3.1 release with datamodel editing
- Updated dependencies
  - @formivue-design/shared@3.1.1
  - @formivue/json-schema@3.1.1
  - @formivue/path@3.1.1
  - @formivue/reactive@3.1.1

Notable changes to `@formivue-design/core` are recorded here.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.0] - 2026-11-25

### Changed

- Document engine responsibilities and the designer-to-schema export boundary. ([`18a74c3`](https://github.com/stefapi/formivue-design/commit/18a74c35863c8d81a5658101656b8912ea7bab3d))

## [3.0.3] - 2026-11-23

### Added

- Released the headless designer engine with workspaces, observable trees, drag-and-drop operations, a material registry, and snapshot history.

[Unreleased]: https://github.com/stefapi/formivue-design/compare/18a74c35863c8d81a5658101656b8912ea7bab3d...main
[3.1.0]: https://github.com/stefapi/formivue-design/compare/8ae97b832cf24cbf950917c87fbcfca6fc900050...18a74c35863c8d81a5658101656b8912ea7bab3d
[3.0.3]: https://github.com/stefapi/formivue-design/tree/8ae97b832cf24cbf950917c87fbcfca6fc900050/design/core
