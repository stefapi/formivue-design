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

- 2a83adc: Add a headless engine for declarative business rules and a standalone Vue editor with nested conditions, priorities and custom actions.

  Support validated project extension documents and apply archived rules in the standard designer preview.

  Track rule paths across field renames, moves and data model variants.

  Support row-scoped rules in repeatable fields. Preserve field identities and layout aliases after inserts, moves and removals.

  Support row aggregates in conditions and actions, including per-parent totals and duplicate detection.

  Add arithmetic formulas to rule actions and comparisons, with nested calculations, numeric aggregates and row-scoped field references.

  Support optional decimal places and rounding modes on formulas and numeric aggregates, including nested and row-scoped calculations.

### Patch Changes

- 1324c01: Add AutoComplete and Mentions with free text, prefix-aware suggestions and a cancellable host loader. Preserve suggestions as UI metadata when generating data documents.
- Updated dependencies [661a78f]
- Updated dependencies [3aba898]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [2a83adc]
  - @formivue-design/core@3.2.0
  - @formivue/actions@3.2.0
  - @formivue/core@3.2.0
  - @formivue/json-schema@3.2.0
  - @formivue-design/shared@3.2.0

## 3.1.1

### Patch Changes

- Bug correction
- Updated dependencies
  - @formivue-design/core@3.1.1
  - @formivue-design/shared@3.1.1
  - @formivue/core@3.1.1
  - @formivue/json-schema@3.1.1

## 3.1.1

### Patch Changes

- official 3.1 release with datamodel editing
- Updated dependencies
  - @formivue-design/core@3.1.1
  - @formivue-design/shared@3.1.1
  - @formivue/core@3.1.1
  - @formivue/json-schema@3.1.1

Notable changes to `@formivue-design/formivue-transformer` are recorded here.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.0] - 2026-11-25

### Added

- Compile separate UI, data schema, and value documents into a live form session that accepts snapshots and patches. ([`6193635`](https://github.com/stefapi/formivue-design/commit/61936356cef37c3642f3c888cfb279293913804d))
- Register component contracts for typed bindings, dataset columns, and validation. Use the chart and advanced material contracts to check filters and complex controls. ([`3d7ff42`](https://github.com/stefapi/formivue-design/commit/3d7ff42ad481170ffc1784d7c5f21d9696031c8a), [`b1bb9e9`](https://github.com/stefapi/formivue-design/commit/b1bb9e94bd42916eb3c9f622d5c3c5b2e0172c5b))
- Generate data models from the canvas, preserve variant data when renaming or moving fields, and project supported schema constraints onto runtime controls. ([`e3caa73`](https://github.com/stefapi/formivue-design/commit/e3caa7394ce94b3ab8bdf50c114a1a3577e3eea4), [`6a3cb36`](https://github.com/stefapi/formivue-design/commit/6a3cb36e18fd19d96526d4c911a58232c032d5b9), [`acae2a1`](https://github.com/stefapi/formivue-design/commit/acae2a12cce7c97ded2febbd44944ca48a781c99))
- Resolve schema branches and local references for bound controls. Reconcile canvas renames and structural changes independently for each variant and persist pending review choices. ([`b579661`](https://github.com/stefapi/formivue-design/commit/b5796615468eb2062bf880328e418f2e2aafad72), [`b0d6f5b`](https://github.com/stefapi/formivue-design/commit/b0d6f5b75501c3540419ee65b3e1acd259709f26), [`bca698e`](https://github.com/stefapi/formivue-design/commit/bca698e13bedf2eb2944c21f776d04b78222e210), [`a894f43`](https://github.com/stefapi/formivue-design/commit/a894f43f06882efa9231de5effc334a899f60073))

### Fixed

- Rebuild missing chart and table row schemas and restore deleted bound fields during reconciliation. Preserve each variant’s type and field settings. ([`a23531d`](https://github.com/stefapi/formivue-design/commit/a23531da349e5c70b3286e565eaed9c0d32c8fd2), [`fe3a778`](https://github.com/stefapi/formivue-design/commit/fe3a778e0d50b05e826de0d2029923397c0c09b8), [`6aff253`](https://github.com/stefapi/formivue-design/commit/6aff2537a83464ee8f27bd98e5eaae42103eb57a))

### Security

- Restrict executable settings in document compilation and combined-schema imports. Require the host to pass `trusted: true` for trusted content. ([`0867154`](https://github.com/stefapi/formivue-design/commit/0867154aad92236654e9a95e16c4b144f37b1b7c))
- Allow only supported rendering attributes in restricted imports, dropping external submission destinations and Vue refs. ([`f82a085`](https://github.com/stefapi/formivue-design/commit/f82a0853848dd5e57165f1873343f1eb80588b93))

## [3.0.3] - 2026-11-23

### Added

- Released conversion between the designer canvas tree and combined Formivue JSON Schema exports.

[Unreleased]: https://github.com/stefapi/formivue-design/compare/18a74c35863c8d81a5658101656b8912ea7bab3d...main
[3.1.0]: https://github.com/stefapi/formivue-design/compare/8ae97b832cf24cbf950917c87fbcfca6fc900050...18a74c35863c8d81a5658101656b8912ea7bab3d
[3.0.3]: https://github.com/stefapi/formivue-design/tree/8ae97b832cf24cbf950917c87fbcfca6fc900050/design/formivue-transformer
