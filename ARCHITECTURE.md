# Formivue architecture

## Package boundaries

Arrows show which layer imports the other layer.

```mermaid
flowchart LR
    Apps["Applications and demos"] --> Design["design/ · visual editing and schema export"]
    Apps --> Runtime["design/ · standard renderer"]
    Apps --> Manager["manager/ · headless runtime and Vue bindings"]
    Design --> Runtime
    Design --> Manager
    Design --> UI
    Runtime --> Manager
    Runtime --> UI["design/vue-ui · headless Vue controls"]
```

1. **Keep the manager headless.** `manager/` owns form values, field state,
   validation, reactions and interpretation of schemas. Its Vue bindings mount
   components supplied by the application. Manager packages depend only on other
   manager packages within the workspace.
2. **Keep editing in the designer.** `design/` owns the editable tree, selection,
   history, drag and drop, property editors and visual materials. It can use the
   manager's reactivity, schema and form APIs. Keep UI components in `vue-ui`
   independent of the Formivue packages and expose their behavior through props,
   slots and events.
3. **Compose the layers in applications.** Playgrounds and examples may consume
   both package families. Libraries cannot depend on the examples. Import other
   packages by their public names and exported subpaths. Keep relative source
   imports within the owning package.
4. **Keep published package dependencies acyclic.** This includes direct,
   optional and peer dependencies. The designer playground in
   `examples/designer-playground` composes the standard stack and loads the
   advanced modules on demand. Its registries stay in the application.
5. **Keep the standard renderer independently installable.**
   `design/formivue-runtime` combines manager packages with `design/vue-ui`.
   `design/formivue-vue` adds designer metadata, canvas interactions and
   locale adapters through public runtime exports.

## Exploring package boundaries

In an indexed checkout, follow the [CodeGraph walkthrough](./DEVELOPMENT.md#architectural-exploration-with-codegraph)
to trace a feature across packages. For a setting that changes the exported
form, explore `transformToSchema` and `createSchemaField` separately. JSON
serialization separates the two call paths. Compare the exported schema
with the field metadata consumed by the runtime and check which component
the application's `Materials` registry supplies.

## Where changes belong

| Concern                                                                                     | Package                                                                                   |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Observable state, field paths, validation utilities                                         | `manager/reactive`, `path`, `shared`, `validator`                                         |
| Form and field state, effects, validation lifecycle, array mutation                         | `manager/core`                                                                            |
| JSON Schema and `x-reactions` interpretation                                                | `manager/json-schema`                                                                     |
| Vue lifecycle and field/component adapters                                                  | `manager/reactive-vue`, `manager/vue`                                                     |
| Responsive grid geometry                                                                    | `manager/grid`                                                                            |
| Authoring tree, workspaces, history, selection, designer drivers                            | `design/core`, with DOM and event utilities in `design/shared`                            |
| Canvas, panels, drag targets, designer context and simulators                               | `design/vue`                                                                              |
| Reusable controls, layout primitives and accessibility                                      | `design/vue-ui`                                                                           |
| Canvas materials, `Behavior` and `Resource` metadata, settings schemas                      | `design/formivue-vue`                                                                     |
| Standard Vue schema bindings and runtime `Materials`                                        | `design/formivue-runtime`                                                                 |
| Property panel and specialized editors such as data sources and reactions                   | `design/vue-settings-form`, `design/formivue-setters`                                     |
| Import and export of UI, data schema and data documents                                     | `design/formivue-transformer`                                                             |
| Designer data model projects, drafts, reconciliation, preview sessions and document editors | `design/data-model`                                                                       |
| Structure sessions, JSON token checks, optional Vue tree and source editor                  | `design/structure-editor`                                                                 |
| Visual JSON Schema and test data controls                                                   | `design/data-schema-editor`                                                               |
| Quick translation dialog and local drafts for model and UI properties                       | `design/i18n-editor`                                                                      |
| Document contracts for advanced controls and charts                                         | `design/data-schema-advanced`, `design/data-schema-charts`                                |
| Declarative action engine, registry, adapters and offline simulation                        | `manager/actions`                                                                         |
| Property commands, shared action inspector, tree and JSON editing                           | `design/vue-settings-form`, `design/action-builder`                                       |
| Business rules, traces and simulation                                                       | `manager/rules`, `manager/rules-inspector`, `design/rule-builder`, `design/rule-debugger` |
| Request resolution and connector editing                                                    | `manager/connectors`, `design/connector-builder`                                          |
| Approval execution and graph editing                                                        | `manager/workflow`, `design/workflow-builder`                                             |
| Same-origin preview iframe for trusted content                                              | `design/vue-sandbox`                                                                      |

## Advanced components

- `manager/flow` implements step navigation, branching and scoped validation
  against the existing form. It has no Vue or designer dependency.
- `design/shadcn-advanced-runtime` contains Vue controls and `AdvancedMaterials`.
  It uses the headless flow package for questionnaire and stepper state.
- `design/shadcn-advanced-designer` uses the runtime and the standard designer
  to register canvas components, settings and palette resources. Applications
  can load the runtime on its own to render an exported schema.
- Both advanced packages expose the same [nine component families](design/shadcn-advanced-runtime/README.md#select-component-families).
  Each designer family imports the matching runtime entry. The designer
  composition filters the advanced document contracts and merges palette
  groups in their original order. The root registries remain available.
  The optional Tiptap packages reuse the `/rich-text` bindings independently.

## Host profiles and legacy documents

The [playground profiles](examples/designer-playground/README.md#extension-profiles)
compose the same public entries for Light, Standard, Business and Full.
The extension profile is independent of the settings panel profile and the
workspace storage key. Changing it preserves the canvas, document project
and workflow saves. Missing material names stay in the schema. The canvas
keeps unresolved nodes, and preview checks nested properties and array
items before rendering. Document validation and trust checks still apply.

## Chart components

- `design/charts-runtime` owns Vue chart components, Unovis rendering and
  `ChartMaterials`. It can render a chart without the designer or the advanced
  controls package.
- `design/charts-designer` owns the corresponding canvas materials, palette
  resources, property schemas and locales, following the `formivue-vue`
  layout. Its `chartExtension` combines these contributions with runtime
  materials and the document contracts from `design/data-schema-charts`.
- Both chart packages expose `/classic`, `/network` and `/maps`. Designer
  families use the matching runtime entry and `/shared`. Compose selected
  families with `createChartExtension` to register the mapping section once.
  Keep world geometry and ELK behind their respective dynamic imports.
- Each chart has its own `x-component` key. The playground loads this extension
  in `mode=charts`. Advanced controls and their contracts are independent of
  Unovis. The chart-free build omits both chart loaders, including live sales.

## The designer-to-runtime contract

1. The canvas renders a `TreeNode` using the designer's component registry.
   Settings editors write to `node.props` through the selected material's
   `propsSchema`.
2. `transformToSchema` exports `{ form, schema }`. `form` carries root layout
   props. `schema` describes fields, containers, default values, component props
   and reactions. `transformToTreeNode` rebuilds an editable tree from this
   object. Keep the object serializable and preserve stable field names and
   component keys used in saved forms.
3. At runtime, `FormProvider` supplies the `Form`. The application can install
   `@formivue-design/formivue-runtime` to use the standard registry.
   `Materials.FormLayout` receives the root props.
   `createSchemaField({ components: Materials })`
   maps the schema to fields, and the registry resolves their visual components.
   The designer preview and the **Designer form** section of `pnpm demo:playground`
   use this runtime path. Applications can also supply their own registry.

For a new material setting, update the authoring schema, its labels and the
runtime binding that consumes it. Check whether the canvas wrapper needs the
same change. Choose a default that preserves the rendering of exports created
before the setting existed. For a bug in values, validation or field identity,
fix the engine behavior in `manager/` so all renderers share the correction.

## Separate form documents

The versioned public contract uses `ui.json`, `data.schema.json` and
`data.json`. The transformer verifies UI bindings and compiles the UI against
the data schema for the existing renderer. The headless data document in
`manager/json-schema` validates complete snapshots and JSON Patch results
before publishing them. It reconciles editable rows by key and keeps local
drafts when remote updates overlap. Its JSON types, pointers and errors are
shared by the validators and resource resolver through a dependency-free
module. Applications own remote subscriptions and revisions. The combined
`{ form, schema }` format remains available.

Documents, project archives and legacy schema imports use restricted rendering
by default. The transformer accepts declarative bindings and rejects executable
rendering settings. Applications can pass `{ trusted: true }` only after
explicitly trusting the source. The trust setting belongs to the application
session. Restricted rendering also filters imported component props and limits
form layouts and native elements to permitted attributes.
The same-origin `vue-sandbox` iframe is for trusted content and assets.

The transformer includes the standard component contracts. Applications pass
a registry to document migration and compilation to add contracts from
`design/data-schema-advanced`, `design/data-schema-charts`, or their own
components. These packages implement the transformer's public extension
contract. The chart extension imports the chart runtime's headless
`data-contract` export to reuse mapping and validation rules. The registry
belongs to the application or session. Installing the chart contracts currently
also installs the chart runtime and Unovis.

`design/data-model` manages the designer's project session. It coordinates
variants and drafts through the transformer, manages the preview document
session and reads and writes versioned project archives. Draft validation
and draft migration are separate from the panel and project persistence.
Its `ui` entry provides the model panel and the three-document JSON editor.
The playground supplies local storage, language, canvas navigation, the
preview renderer and the editor for the combined Formivue JSON format.

### Canvas, project files and preview

The playground coordinates three independent choices. The designer owns the
editable tree. The data model panel selects a document to edit. The preview
selects what to run. Selecting a project file does not replace the tree.

| Source                      | How it reaches the renderer                        | Lifetime                                                |
| --------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| Designer                    | Transform the active tree, including unsaved edits | Default on startup and after a canvas change            |
| Base, variant or JSON draft | Read the selected documents and compile a snapshot | Until a source change, canvas change or reload          |
| Applied JSON                | Apply validated documents to the preview session   | The project can retain applied documents across reloads |

The [playground host](./examples/designer-playground/src/app.ts) sets
`explicitPreviewOnly` and skips automatic restoration of the applied preview.
[`useStudioPreview`](./examples/designer-playground/src/widgets/PreviewSource.ts)
reads a `previewSources` entry on demand. It calls `preview.replace` before
changing the source label. A failed read or compilation leaves the previous
form active. Choosing a snapshot does not commit the draft. Reloading that
source reads it again. A change to the serialized tree clears the snapshot
and returns control to the designer.

### Editing generated code and business documents

The playground regenerates `Form.vue` and `Form.tsx` from the canvas. Applying
a draft parses supported static field tags and layout settings and updates
the tree. The two drafts track their own starting revision. A stale or invalid
draft stays available for correction. The importer does not execute user code.

Business tools share applied project extensions with the JSON editor.
`rules.json`, `connectors.json`, `workflow.json`, `ruleScenarios.json` and
`ruleBindings.json` are validated before commit. Bindings map stable field IDs
to paths. A binding edit resolves the target and updates affected rule
references together. Project archives carry committed extensions and model
drafts. Unapplied business JSON and generated code drafts stay in memory.

### Form language and translation ownership

The UI document owns the ordered locales, default and optional fallback in
`ui.i18n`. The combined canvas format stores these settings in `form.i18n`.
The transformer splits `x-i18n` annotations between schema metadata and UI
overrides. Keep the multilingual source documents when saving a project.
The compiled schema represents one resolved language.

The [translation editor](./design/i18n-editor/README.md) manages local drafts.
The project coordinates bulk edits, CSV review and history across both
documents. Inheriting removes an override. Hiding stores an explicit empty
label. The preview exposes a language picker for two or more configured
locales. Changing the form locale updates mounted fields while preserving
form values and the host interface language.

## Verification

- `pnpm lint` checks static import boundaries. The
  [workspace architecture test](./scripts/__tests__/architecture.spec.ts)
  checks declared dependencies, cycles in the published library graph and
  the JSON Schema document modules, and membership in the fixed release group.
- [The schema-flow test](./design/formivue-vue/src/__tests__/schema-flow.spec.ts)
  covers serializing an export, rendering it with `Materials`, running a reaction
  and submitting values. Layout tests should include child fields. Array tests
  should check field state after rows move or are deleted.
- [The standalone runtime test](./design/formivue-runtime/src/__tests__/schema-flow.spec.ts)
  renders and edits repeatable fields from a serialized schema. The architecture
  test also checks the runtime's transitive workspace dependencies.
- `pnpm harness` runs these checks alongside the workspace builds, dependency
  analysis, type checking, tests and smoke checks used in CI.

## Typed scalar expressions

The [expressions entry](./manager/shared/README.md#typed-expressions) of
`@formivue/shared` separates schema decoding, type checks and bounded evaluation.
The host owns path resolution and access to data. Only the operation names and
finite arithmetic are used by the existing rule calculator. Its decimal
rounding boundaries and aggregate readers remain local to the rules package.
The POST adapter consumes a scalar node without importing connectors. Existing
connector execution still uses its own validated template, expansion budget and
omission semantics. The expression entry grants no trust to executable schemas.

## Optional business rules

[manager/rules](./manager/rules/README.md) runs versioned rule documents
against a core form. [design/rule-builder](./design/rule-builder/README.md)
edits those documents with Vue and the engine's public registry. Applications
supply the field list and extensions. The designer playground composes the
editor with a test form and attaches the applied rules to the form used by
the standard preview. Neither the standard runtime nor the schema transformer
imports these packages. The playground registers an archive validator for
`state.extensions.rules`. The data model owns JSON storage and validation
hooks without depending on the engine. A standalone rules file remains optional.

The engine optionally emits an evaluation trace after each pass. It has
no dependency on [rules-inspector](./manager/rules-inspector/README.md),
which merges partial row evaluations and keeps a bounded in-memory history.
The optional Vue [rule-debugger](./design/rule-debugger/README.md) supplies
a trace callback to a preview slot. In the designer only **Rules → Test**
connects that callback to a fresh canvas form. Reset remounts this form.
The applied preview and project archive exclude live simulation state and traces.
The designer stores explicitly saved test cases in `state.extensions.ruleScenarios`.
The inspector validates these cases and compares field results. The debugger
edits cases and displays differences. The playground hosts each replay in
a separate, disposable preview and cancels outdated runs after edits.
Optional scenario steps share that preview until the case ends. The host
observes field input and focus transitions. It captures the current focus
immediately and reads the other results after Vue updates. The inspector
owns cancellable delays. The preview adapter replays focus through the field
lifecycle so the designer keeps its browser focus.
Core array fields expose the structural operation during their input event.
The optional request wait is a session callback. The inspector enforces
the deadline and cancellation. The designer tracks requests within the
trusted simulation scope and observes loading state on that form only.
The inspector validates optional scenario response definitions and passes a
copy to the session factory. The designer installs session-specific browser bindings before mounting
the fields. Direct fetch calls, window.fetch, asynchronous XMLHttpRequest
and Axios share one route table and lifecycle. With simulated responses
enabled, unmatched calls through these bindings fail locally. Vue materials
can use the independent vue-ui HTTP injection key. The host owns the
adapters and preserves the browser globals. The expression scope provides
dependency injection and does not sandbox arbitrary trusted JavaScript.
The rule debugger exposes HTTP adapter factories for external SDKs. The
playground instantiates them once per simulation with its scoped transport
and abort signal. Trusted reactions use `$clients` and Vue materials use
`useSimulationClient`. Factories and client instances stay outside archives.
Live HTTP recording is opt-in for trusted previews. The debugger converts
exchanges from scoped transports into validated scenario mocks. Recording
state is disposable and only reviewed mocks enter the scenario document.
Repeated method and URL pairs in the existing array form ordered sequences.
The inspector exposes a resolver with one cursor per route. The designer
creates it once per preview and shares it across all scoped transports.
Cursors advance at dispatch and stay out of project archives. The debugger
stores the optional `onExhaustion` setting once per route. The inspector
validates and applies it, repeating the last response by default. The
designer reports exhaustion in error mode as a scenario failure.
Optional HTTP expectations are separate from mock responses. The designer
observes scoped dispatches from initialization through the last step. The
inspector checks counts and optional global order before session disposal.
The debugger edits these expectations and reports differences.
Per-call checks use normalized query values, headers and decoded bodies.
The designer inspects scoped transports, while the inspector owns comparison
and unordered matching. Actual header and body values stay out of serialized reports.
The inspector provides transient scalar and item previews for keyed array differences.
The debugger reveals them only on demand.
Explicit JSON array keys share one identity extractor for editor remapping
and replay comparison. The inspector pairs rows by key and evaluates each
matched payload with the nested settings at the expected index.
The data model handles persistence through its existing extension hooks.

The designer stores canvas paths in the shared rule document and keeps
referenced field IDs with their paths in `state.extensions.ruleBindings`.
The playground resolves those IDs against the selected draft for editing
and the applied UI for preview. It maps edits back to the canvas before
saving. The headless path helpers know only dot-separated paths. The
transformer exposes `visitUiNodes` to resolve nested data scopes.

Array rules use a `*` segment per repeated level. The designer maps item
templates and UI document item scopes to these paths. The rules engine
resolves concrete row indexes after the reactive batch and tracks original
settings by field instance. Core array operations maintain field identities
and data path aliases independently of the rules engine.

The rules engine resolves aggregate source paths against form values, including
unmounted rows. It shares column summaries within an evaluation pass and groups
nested rows by the current parent. The editor uses the engine's public aggregate
types and scope checks. Projects store these expressions in the rule document.

Arithmetic formulas are JSON expression trees. The rules engine validates
their depth, operations and row scopes and resolves operands with the same
field and aggregate readers as conditions. Path mapping visits both operands
recursively. The editor consumes the public operation list and types.

Optional rounding settings belong to individual formula and aggregate nodes.
Only the headless rules package depends directly on decimal.js. The engine
uses a private decimal configuration and exposes ordinary numbers to form
fields and operators. The editor uses the public rounding modes and limits.

Numeric presentation is part of the NumberPicker component props. The
independent vue-ui package shares locale and format options between the
input and the runtime's read-only display. The designer supplies the field
settings and language. Form values, rule operands and array data stay numeric.

List footers use the same numeric summary helper in `@formivue/shared`
as the headless rule engine. The runtime reads the item template and
calculates group and overall summaries from reactive row values. The
designer adapts its template to the runtime's public footer bindings.
The generic vue-ui table only renders supplied footer cells. This keeps
the rules engine optional and avoids creating synthetic form fields.

Each footer calculation can override presentation separately for its total
and subtotals. The shared row traversal supplies the metric index and group
level to the accumulator factory. The runtime resolves precision,
rounding mode and stage separately at both levels, including percentage scaling and
currency defaults. Only the numeric rounding settings are passed to
the engine. Both layers use the decimal accumulator in `@formivue/shared`
for rounded values. Each accumulator receives only rows that pass its
filter. Row rounding converts each value to integer units at the selected
precision before accumulation. Final rounding remains the default.
The independent vue-ui formatter handles localized output. Rules read raw
values by default. Rounded, adjusted and adjustment references share one rounded
summary. The shared allocator exposes both the adjusted amount and the
signed share at the allocation precision. The engine caches these per
group and calculation. A group without a correction has a zero share.
The designer stores `ruleSubtotalValues: 2` alongside saved rules in the
project extensions. When this marker is absent, the designer upgrades
legacy rounded subtotal references to adjusted ones. The archive package
remains independent of the rules engine.

The runtime exposes `getArrayFooters(schema)` to project footer settings
and resolve grouping and filter IDs into data paths. Filter paths are
relative to one row. The playground supplies these definitions
to the editor and engine. Rules identify a footer by column path
and optional calculation ID. The original calculation has no ID. Each
additional entry keeps its ID through reordering and label edits. Rules
can select a literal group or the current row's group. Rendering and evaluation
share the filter and grouping algorithm in `@formivue/shared`. Each metric
inherits the list filter independently for totals and subtotals. Field
overrides replace the corresponding filter. A group is created on the
first matching subtotal across all metrics. The engine caches
summaries per concrete list and uses decimal accumulation for rounded
expressions. Neither package reads the DOM or creates synthetic fields.

The runtime resolves the list's grand total source and per-calculation
overrides before projecting footer definitions. For grouped calculations
using `roundedSubtotals`, the shared traversal skips direct accumulation
of the grand total. The renderer and rules engine use the same decimal
sum in `@formivue/shared` on each metric's rounded group results. The
raw sum and its final rounding are available to rule references without
parsing formatted text.

For grouped sums, `footerDistributeRounding` projects to the optional
`distributeRounding` flag. The shared traversal tracks whether each metric
includes the same rows at both levels. After computing the grand total,
`@formivue/shared` allocates its rounding difference by group key using
integer decimal coefficients. The renderer and adjusted rule operands
consume those adjustments without writing them back to rows or feeding
them into the grand total.

The list's optional `footerRoundingDistribution` projects to
`roundingDistribution` on eligible footer definitions. The shared allocator
owns all three methods, the typed group matching and the fallback to
largest remainders. Each concrete list and metric resolves its own groups.

For each grouped sum with both levels, the runtime resolves the primary
field's `footerRoundingDistribution` or the named entry's
`roundingDistribution` against the list default. Each entry inherits
directly from the list. An explicit `none` disables distribution for that
entry. The renderer and `getArrayFooters` share this resolution, so rules
receive an effective method per field and footer ID.

The list's optional `footerShowAdjustment` is a presentation setting.
Both the designer canvas and the runtime render the signed share from
`footerRoundingChanges` alongside the adjusted subtotal. The setting
does not enter the rule definitions or submitted data.

The renderer resolves adjustment visibility separately for each sum.
A numeric field's `footerShowAdjustment` controls its primary calculation.
Each named calculation carries its own optional `showAdjustment`. Both
inherit the list setting directly when omitted. These overrides stay
outside `getArrayFooters` and never change distribution eligibility.

## Optional approval workflows

[manager/workflow](./manager/workflow/README.md) runs role-based approval graphs
and legacy sequential circuits. JSON v2 uses ordered transitions with optional
conditions and traversal limits. The headless engine checks reachability,
rejects unbounded cycles and restores traversal counts from decision history. It consumes built-in rule operators
through `@formivue/rules/conditions`. The `@formivue/workflow/document`
entry exposes validation and conversion independently of instance execution.
Form navigation stays in manager/flow.
[design/workflow-builder](./design/workflow-builder/README.md) provides a
controlled Vue editor, SVG graph and local simulation through `/editor`,
`/graph` and `/simulation`. Only the simulator imports the execution engine.
The root entry composes all three for existing hosts. The designer playground
derives scalar field paths from the canvas schema and registers the
workflow validator with the document project. The optional
`extensions.workflow` holds one versioned definition. Simulation data,
decisions and actors remain outside project archives and runtime schemas.
The application owns authentication and durable execution.
Automatic nodes reference project rules and connectors by ID. The host
injects the resource catalog and executor. The playground adapter calls
the public rule engine and connector APIs. The workflow engine records
outcomes and checks routes without repeating side effects on restore.

The workflow engine exposes versioned JSON snapshots and checks recorded
routes and decisions on restoration. It has no storage dependency.
The Vue builder accepts an optional simulation store. The designer
playground supplies browser storage scoped to each designer profile. The
simulator saves the submitted input and snapshot after decisions and
resubmissions. Manual saves and autosaves share the same conflict checks.
Production applications own the instance IDs and trusted storage.

## Optional REST connectors

[manager/connectors](./manager/connectors/README.md) validates versioned
JSON definitions, prepares requests and maps responses. It has no workspace
or framework dependencies. A caller supplies the value reader and transport.
[design/connector-builder](./design/connector-builder/README.md) edits the
document from a field catalog. The host can supply test values, a session
secret resolver and a transport for explicit HTTP tests. Offline request
inspection resolves inputs without dispatching a request. Test responses
can guide field mapping. Diagnostic masking reduces exposure of credentials
but cannot sanitize arbitrary server data.

The visual POST editor adapts the shared structure session to nested JSON,
list transformations and conditional properties. Text, XML, URL-encoded and
multipart bodies use the same runtime input scopes. The host supplies
`$context` and published `$steps` results. A missing scoped value cannot
fall back to a form field. File parts still read local form paths. Keep
credentials and file handles out of serialized definitions.

The designer playground registers the optional `extensions.connectors`
validator, provides a preview tool and connects the active form through
`service/form-connectors.ts`. Explicit execution uses the simulation
transport when present. Importing projects and opening previews do not
execute connectors. The renderer, rule engine and UI controls remain
independent. Requests, responses and temporary options stay out of the
connector document. A scalar result becomes a regular form value.

For declarative field reactions, the schema stores a connector ID, a mode
and a delay. The host adapts approved definitions with
`connectorReactionSource` and installs them through `createReactionSources`.
The packages share a structural interface and have no dependency on each
other. A session binds each request to the field named by its output.
Automatic GET tracking requires explicit activation. POST always requires
an explicit run. Changes to inputs or eligibility invalidate pending work.
The session aborts the transport and checks field identity and destination
again before applying a result, even if the transport ignores cancellation.

## Reaction context and approval workflows

The workflow instance exposes the latest outcomes of one submission through
`publication`. The simulator emits this detached projection separately from
its localized display. The playground filters the projection to authorized
scalar paths and calls `setReactionContext` on the active preview form.
The field runtime has no workflow dependency. It observes individual keys
outside form values, replaces all keys in one batch and never looks up an
absent scoped key in submitted data. The editor receives path metadata only.
Applications must authorize every published path and remote destination
and revalidate submissions independently of the visible field state.

## Offline reaction replay

The field editor and the playground simulator share `ReactionReplay`.
The host provides field documents, connector input paths and business
rule writers. The JSON schema package evaluates the same typed programs
used at runtime on a copy of the test input. It has no transport or rule
engine dependency. Static diagnostics include both branches. The trace
follows actual reads and writes for the selected event and bounded cascades.
The ordinary scenario runner remains responsible for complete business
rule execution, recorded user interactions and HTTP expectations.

## Declarative UI actions

The [version 1 contract](manager/actions/README.md) lives in
`@formivue/actions`. Its only workspace dependency is `@formivue/shared`
for typed expressions. Both the transformer and the JSON schema package
consume its public reader. Store `x-actions` in the UI node's `field`
metadata, directly on the projected schema. Keep it out of component props,
data schemas and submitted values.

Validate the contract even for trusted UI documents. Schema compilation
and reactive field traversal must leave these instructions inert. An action
describes an explicit event. Reactive subscriptions remain the responsibility
of `x-declarative-reactions`. Only an explicit dispatch on a session's
`createActionEngine()` instance invokes the capabilities in its own registry.
The engine checks the selected event and all nested branches before executing
any handler, then checks each capability again before use. Keep optional business
engines, Vue materials and transport credentials outside the contract package.

The engine and action editor share `actionScopes` to validate references against
preceding producers within one event. The engine resolves `results`, `event`
and caught `error` locally. Keep `steps` for workflow results provided by the
authorized host reader. Editor source metadata grants no runtime access.

### Global action library

The form owns one optional `ui.form["x-action-library"]` document. A button
stores only an `action.call` step, a stable identifier and input expressions.
The transformer checks the declarative library in both trust modes. The preview
passes it to the action provider separately from layout attributes.

The engine snapshots the library per session. It checks every branch of the
call graph before execution, rejects cycles and bounds the expanded step count.
Calls reuse the caller's capabilities, activation target, run ID and abort signal.
Each invocation has private results, error scope and cleanup. Only the outcome
crosses the call boundary. No additional event dispatch or concurrency slot is
created. Replacing the Vue provider library disposes the previous session.

### Editing and relocating action references

The optional action builder shares the structure editor's strict JSON reader
and source view. Only a validated candidate replaces the current tree. The
designer commits one document on Apply. Monaco loads through the host's
optional editor extension. Neither switching views nor parsing an archive
executes a command.

A detached UI fragment can be checked before its form library is known.
A complete form compilation or canvas import also verifies local calls
against global definitions. The designer stages action and reaction edits
together, using the same before and after locations for both. Ambiguous
references abort the rename. Result references bind within one event and
page destinations bind within the closest navigation container.

### Action authorization and import

The document reader validates action syntax, owner location and global
references independently of the rendering trust flag. Only the form owns
the library. A field owns its event document. Neither document can supply
a registry, a grant or an authorization callback.

The host creates the engine or Vue provider with `restricted: true` for
imported forms. This denies commands by default, including presets and
global calls. A synchronous `authorize(step, target)` callback can permit
specific commands. Its decision is combined with the registered adapter's
own check. The engine checks all branches before the first effect and checks
each command again before dispatch. Vue recreates the session when policy
changes, including scoped navigation engines.

The playground marks opened archives and restored projects outside the
serialized tree. Button actions require a separate, revocable grant for that
preview. Trusted JavaScript mode does not imply this grant. This policy
covers action dispatch only. Other features such as automatic reactions,
data sources and custom host code have their own execution boundaries.

### Offline action simulation

An optional `onTrace` observer receives immutable structural events from the
headless engine. Each path joins step IDs with `/`, including nested calls.
The trace omits payloads, result bodies, exception messages and field values.
Keep identifiers free of personal information.

`simulateActions` creates a disposable registry and a private copy of the
scenario. It evaluates real control flow, expressions and global calls.
Only simulated field updates affect subsequent reads. Validation, submission,
remote calls, business operations and user decisions use explicit fixture
outcomes. The simulator never receives a live registry. A replay starts over
from the same snapshot with a fresh engine. Persisting a report as JSON drops
the replay function and its private inputs. Scenario drafts belong to the
open editor and are excluded from project archives.

### Execution feedback

The headless `registerFeedbackActions` adapter delegates decisions and messages
to session callbacks. The Vue provider supplies a dialog queue and a bounded
notification list. Explicit host handlers take precedence. Provider changes and
unmount release subscriptions and abort pending work. A refusal is a business
cancellation. Changing values while the default dialog is open invalidates the
request. The provider renders localized error categories, never raw exceptions.

### Application extensions

Keep executable extensions in the host session. Pass only the projection from
`hostActionCatalog` to the designer. Bind the callbacks with `registerHostActions`
on the registry passed to the form provider. The JSON names an event or a
handler and maps explicit inputs. Names are exact registry keys, including
any dots. The engine never traverses a global object to resolve them.

Notifications are one-way. Awaited calls publish declared scalar outputs
after checking the session, input values and authorization again. Cancellation
cannot undo an external effect already performed by the host.

### Approval decisions and page navigation

The workflow adapter binds one session to an authorized actor and a live workflow instance.
Only the host reads validated values, runs automatic steps, persists transitions and
refreshes the session. A button can identify a human step and supply a comment.
It cannot assign a role or provide a substitute identity.

The navigation adapter in `@formivue/actions` depends on a structural controller.
Stepper and Questionnaire provide their nearest controller to nested action buttons.
A host registration takes precedence. Navigation can validate pages and change focus.
It cannot finish the form, submit a workflow or record a decision.

### Named reactions and rule actions

Register the schema and rule adapters on the active form registry. The action
engine imports neither business runtime. Schema bindings own named entries
and dispose them with the field. A manual call evaluates the existing compiled
branch against current inputs and never queues a write for an absent field.
Remote requests remain separate connector capabilities.

The rule engine resolves one enabled rule for an explicit command. Dry
evaluation plans the winning operations without running their setters.
Application recalculates the plan and verifies the destinations before writing.
Automatic cascades retain normal priority and stabilization checks. Rule action
results contain counts and match status. Detailed reads stay in the local trace.

### Connector actions

The optional `@formivue/actions/connectors` entry consumes core and REST
connectors as optional peers. Register an approved catalog on a per-form
registry before creating the engine. Supply transport, secret resolution
and published context through the host. A button can override declared
parameters but cannot choose a URL, headers or a destination field.

The engine schedules activations by target. The connector session arbitrates
writes by destination field across manual requests and action buttons.
A newer request cancels the previous writer. Only a current, mapped response
can update the field and become a step result. Dispose the session when
replacing the form or catalog.

### Form and field adapters

The optional `@formivue/actions/form` entry consumes the public API of
`@formivue/core`. Register it on the session's engine registry. A form binding
captures a specific form, so never put it in a shared registry template.
The host owns the delivery callback and access policy. Field actions target
concrete addresses or data paths. A field supplies focus via its injected
actions or the host adapter. No DOM or Vue dependency is required.

Submission delegates to the core submit lifecycle, which validates the current
values before delivery. A rejected validation blocks delivery even without
field feedback. Changes to values or the field graph while validation is
pending invalidate the verdict. The form adapter never publishes a copy of
submitted values or the transport response into the action report.

### Visual action editing

`design/vue-settings-form` owns the simple command model and the commit to the
selected node. The optional [action builder](design/action-builder/README.md)
uses the public `simpleActions` helpers and a `structure-editor` session.
The property panel and advanced view share the action catalog and contextual
inspectors. Both can edit ordered steps, conditional branches and global
action references. The catalog explains unavailable commands. Runtime
authorization remains the host’s responsibility.
The host registers it under `settings.ActionBuilder` from Standard onwards.
Light has no dependency on the advanced editor. The advanced session edits
only the click branch, preserves other events and validates the whole
document before emitting it. Tree IDs identify editor rows. Step IDs are
persisted in the action document and regenerated only for newly added or
duplicated steps.
