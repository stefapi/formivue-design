# @formivue-design/workflow-builder

## 3.2.0

### Minor Changes

- 1324c01: Add Descriptions, Timeline and Result to advanced displays. Select fields for a live summary, configure manual events and outcomes, or follow localized workflow simulation snapshots.
- 6ced908: Add a headless approval workflow engine and a Vue editor with role-based decisions, conditional steps, corrections and simulation.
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

- ee99759: Expose WorkflowSimulation with an optional form value provider for validated submissions and corrections from a live preview. Support restoring saved form values and decision history before starting a new instance.

  Automatically persist submitted data, decision history and workflow state after each decision and corrected submission when a simulation store is provided.

- ee99759: Add automatic rule and REST connector steps to workflow graphs with host-provided execution, success and failure branches, retries and resumable simulations.
- ee99759: Expose optional workflow editor, graph and simulation entries, independent document validation and lightweight rule conditions. Existing root imports remain available.
- ee99759: Support JSON workflow graphs with ordered conditional branches, bounded loops, resumable execution and a graphical Vue editor. Keep version 1 workflows and snapshots readable.
- 6ced908: Save and restore approval workflow snapshots with their decision history and submission routes. Support named simulations through an optional store.

### Patch Changes

- Updated dependencies [6ced908]
- Updated dependencies [661a78f]
- Updated dependencies [ee99759]
- Updated dependencies [ee99759]
- Updated dependencies [ee99759]
- Updated dependencies [6ced908]
  - @formivue/workflow@3.2.0
