# @formivue-design/data-model

## 3.2.0

### Minor Changes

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

- Updated dependencies [1324c01]
- Updated dependencies [1324c01]
- Updated dependencies [1324c01]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [661a78f]
- Updated dependencies [2a83adc]
- Updated dependencies [d5d047b]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [2a83adc]
- Updated dependencies [1324c01]
- Updated dependencies [2a83adc]
- Updated dependencies [cac8e52]
- Updated dependencies [3aba898]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [925f3b8]
- Updated dependencies [2a83adc]
- Updated dependencies [925f3b8]
- Updated dependencies [d5d047b]
- Updated dependencies [2a83adc]
  - @formivue-design/vue-ui@3.2.0
  - @formivue-design/formivue-transformer@3.2.0
  - @formivue/shared@3.2.0
  - @formivue-design/core@3.2.0
  - @formivue-design/structure-editor@3.2.0
  - @formivue/core@3.2.0
  - @formivue/json-schema@3.2.0
  - @formivue-design/data-schema-editor@3.2.0

## 3.1.1

### Patch Changes

- Bug correction
- Updated dependencies
  - @formivue-design/core@3.1.1
  - @formivue-design/data-schema-editor@3.1.1
  - @formivue-design/formivue-transformer@3.1.1
  - @formivue-design/vue-ui@3.1.1
  - @formivue/core@3.1.1
  - @formivue/json-schema@3.1.1
  - @formivue/shared@3.1.1

## 3.1.1

### Patch Changes

- official 3.1 release with datamodel editing
- Updated dependencies
  - @formivue-design/core@3.1.1
  - @formivue-design/data-schema-editor@3.1.1
  - @formivue-design/formivue-transformer@3.1.1
  - @formivue-design/vue-ui@3.1.1
  - @formivue/core@3.1.1
  - @formivue/json-schema@3.1.1
  - @formivue/shared@3.1.1
