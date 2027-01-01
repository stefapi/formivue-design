# Development guide — formivue / formivue-design

Everything you need to work on this monorepo: package installation,
build, tests, demos, version bumping, publishing.

The one-liner:

```bash
corepack enable && pnpm install --frozen-lockfile && pnpm harness
```

## Table of contents

- [Requirements](#requirements)
- [Repository layout](#repository-layout)
- [Architectural exploration with CodeGraph](#architectural-exploration-with-codegraph)
- [Installing the packages](#installing-the-packages)
- [Build](#build)
- [Playground checks](#playground-checks)
- [Tests](#tests)
- [Quality: lint, format, typecheck](#quality-lint-format-typecheck)
- [Demos & playgrounds](#demos--playgrounds)
- [Version bumping](#version-bumping)
- [Publishing](#publishing)
- [Project harness and continuous integration](#project-harness-and-continuous-integration)
- [Pre-pull-request checklist](#pre-pull-request-checklist)
- [Size budgets](#size-budgets)

## Requirements

| Tool | Version                             | Why                                          |
| ---- | ----------------------------------- | -------------------------------------------- |
| Node | `>=24 <25` (`engines` field)        | runtime for the Vite builds, tests and smoke |
| pnpm | `10.34.11` (`packageManager` field) | workspaces + `overrides` — a single lockfile |

Enable pnpm through corepack (it honors the `packageManager` field of
`package.json`):

```bash
corepack enable
pnpm --version   # 10.34.11
```

## Repository layout

[ARCHITECTURE.md](./ARCHITECTURE.md) describes the dependency rules and the
contract between the designer and the runtime.

A **self-contained** pnpm-workspaces repo
([`pnpm-workspace.yaml`](./pnpm-workspace.yaml): `manager/*`, `design/*`,
`examples/*`) — two clearly separated roots:

| Folder      | Content                                             | Published      |
| ----------- | --------------------------------------------------- | -------------- |
| `manager/`  | the form engine `@formivue/*`                       | yes (`npm`)    |
| `design/`   | the designer `@formivue-design/*`                   | yes (`npm`)    |
| `examples/` | the Vite apps (basic, sandbox, engine playground…)  | no (`private`) |
| `scripts/`  | project tooling, demo launcher and workspace checks | —              |

The `overrides` in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml) ensure
that every `@formivue/*` dependency
resolves as `workspace:*` to `manager/` (no sibling checkout to clone, a
single lockfile for the whole repo). The `pnpm check:formivue` smoke
additionally verifies that every resolution really points inside
`manager/` and that the `@formivue/reactive` instance is unique.

## Architectural exploration with CodeGraph

CodeGraph is optional. If the checkout already has a `.codegraph/` directory,
run these commands from the repository root. Start with `codegraph status`.
After changing branches or editing source files, refresh the local index
with `codegraph sync`. Keep the index out of version control.

For example, to follow a button activation from Vue to the headless engine,
start with the provider and the engine factory. The MCP tool
`codegraph_explore` accepts the same query as `codegraph explore`.

```bash
codegraph explore "FormActionProvider createActionEngine"
codegraph callers createActionEngine
codegraph callees createActionEngine
codegraph impact createActionEngine
codegraph affected manager/actions/src/engine.ts
```

Use the call paths to locate the Vue adapter and its public imports. Check
where the host registers the handlers when the graph stops at a registry
lookup. Review the impact list for other consumers, including the simulator.
The affected tests are candidates. Build the changed packages and run the
[relevant tests](#tests) to confirm the behavior.

## Installing the packages

```bash
git clone https://github.com/stefapi/formivue-design.git && cd formivue-design
pnpm install
```

- `pnpm install` creates/honors `pnpm-lock.yaml` and **links the
  workspace packages** (`workspace:*`) — no local publishing needed to
  develop;
- in CI (or to verify an up-to-date lockfile):
  `pnpm install --frozen-lockfile`;
- after any `package.json` change (adding/removing a dependency), rerun
  `pnpm install` to refresh the lockfile and the links.

Add a dependency to a specific package:

```bash
pnpm --filter @formivue-design/vue-ui add reka-ui
pnpm --filter @formivue/example-vite-usage add -D vite
```

> ⚠️ The common metadata (`version`, `repository`, `bugs`, `homepage`,
> `author`, `license`) of every `package.json` is **generated** from
> [`package-meta.json`](./package-meta.json) (see
> [Version bumping](#version-bumping)) — do not edit it by hand inside
> the packages.

## Build

Libraries build as ESM with tsdown. Their public exports point to JavaScript
and TypeScript declarations in `dist/`. Packages with styles can also ship
a `styles.css` export.

```bash
pnpm -r build    # builds the workspace libraries and example apps
pnpm build       # same thing (root shortcut)
```

pnpm builds dependencies before the workspaces that consume them. Independent
packages can build in parallel.

A single package:

```bash
pnpm --filter '@formivue-design/vue-ui...' build
pnpm --filter '@formivue/vue...' build
```

Special builds:

```bash
pnpm --filter @formivue-design/designer-playground-example build  # included in pnpm build
pnpm --filter @formivue/vue build:docs                        # vitepress site (static dist)
```

The VitePress package reference uses the public entry points from each
`package.json` and the built TypeScript declarations. Run `pnpm build` first
and rebuild changed packages before refreshing the reference. To add a package,
link it from both `manager/vue/docs/{guide,fr/guide}/packages.md` tables and add
`manager/vue/docs/.vitepress/api/examples/<slug>.ts`. Its first two comment
lines introduce the example in English and French. The rest is the displayed
TypeScript snippet. For a second scenario use the same format in `usage/<slug>.ts`
beside `examples/`. Write both `reference/en/<slug>.md` and
`reference/fr/<slug>.md` in the same API directory. Use level-two headings
for practical scenarios. Mention public symbols in backticks so their API
entries can link back to the relevant section. The API generator associates calls with declarations and
links short test excerpts to their source when the guide has no matching call.
It documents instance methods even for classes obtained only through a factory.
Each public method needs a description and a call example in both languages.
In `methods.mjs`, use the exact receiver and method shown in the reference.
The first entry supplies example arguments without parentheses, followed by
English and French explanations. A matching guide or test call takes priority.
Standalone type aliases and interfaces are excluded. Check the snippets with
`pnpm exec tsc -p manager/vue/docs/.vitepress/api` and restart the docs server
after changing the declarations or examples.

The `examples/` apps consume the packages' **`dist/`** (including Tailwind
`@source`). Both `pnpm start:playground` and `pnpm start:charts` rebuild their
direct and transitive workspace dependencies before starting Vite. If you edit
a package while Vite is running, rebuild it with `pnpm --filter <pkg> build`
or restart the playground.

### Standard rendering

`@formivue-design/formivue-runtime` owns the standard schema bindings and
`Materials`. It uses manager packages and `vue-ui`. Designer materials and
their `Behavior` and `Resource` entries belong in `formivue-vue`.
The **Designer form** section of `pnpm demo:playground` consumes the runtime
directly. See the [package README](./design/formivue-runtime/README.md) for
the registry and stylesheet imports.

To build local archives of the runtime and its workspace dependencies, run:

```bash
archive_dir="$(mktemp -d)"
pnpm --filter '@formivue-design/formivue-runtime...' build
pnpm -r --filter '@formivue-design/formivue-runtime...' pack --pack-destination "$archive_dir"
```

Install the runtime archive in a clean Vue app with the matching
`@formivue/core` and `@formivue/vue` versions. Resolve unpublished workspace
dependencies from their matching archives or a local registry. Check the
installed dependency tree, render and submit a form, and build the Tailwind
entry. For strict declaration checking, see the runtime README's Vue
compiler type dependency.

### Data model in the designer playground

Start with `pnpm start:playground` and open **Data model** from the left sidebar
or the panel navigation on a small screen. The **Variants demo** link opens
`?demo=variants` in a separate local workspace. It includes two variants with
renamed JSON keys, validation rules and a read-only field. Add `mode=advanced`
to enable advanced component contracts or `mode=charts` for both advanced and chart contracts.

Use `?demo=structures&bundle=business` to compare nested test data and three
local POST formats. See the [English](manager/vue/docs/guide/structure-editor.md)
and [French](manager/vue/docs/fr/guide/structure-editor.md) walkthroughs.

The schema view shows editable field rows beside `data.schema.json`. Expand
objects and arrays to work on their children. A field's settings open on
type-specific validation, with separate tabs for its details and canvas bindings.
**Advanced** shows configured rules and lets you find others by label or JSON
Schema keyword. Each rule opens its own editor. **Generate from canvas**
reconciles canvas changes, and **Project and variants** groups variant creation
and project archives. Schema and test data edits share a locally persisted draft.
Applying a valid draft updates the preview. In **JSON documents**, download and import
`ui.json`, `data.schema.json` and `data.json` to move a variant. Use a project
archive to move the canvas and the editable project together. See the
[playground guide](./examples/designer-playground/README.md) for the import
policy and demo URLs.

## Playground checks

Run `pnpm start:playground` from the root. Open the
[Business travel example](http://127.0.0.1:3004/?demo=business&bundle=business)
for rules, connectors and approvals. Use
[Full](http://127.0.0.1:3004/?demo=business&bundle=full) to check Monaco and
charts. Use a fresh browser profile for the seeded values if you already have
a saved project. The example uses local fixtures and simulated POST routes.
Changing a URL can send a real request.

### Preview and source changes

1. Open **Preview**. Check **Now previewing** shows **Designer** and the
   traveller is Camille Martin. Exit, change a field title without saving and
   reopen the preview. The new title should appear immediately.
2. In a fresh example, use **Version to preview** to open **Variant · Madrid**.
   The mission budget shows €720. Switch to **Draft · Madrid** and check
   €1,440. **Variant · Paris** starts with the site audit and shows €380.
   Compare the [expected values](./README.md#try-the-travel-request).
3. Reload the page with a draft selected. The toolbar should return to
   **Designer** and the draft should still be available. Check the same
   return to **Designer** after changing the canvas with a snapshot selected.
4. In a disposable project, introduce a syntax error in a JSON draft and
   try to preview it. Check the error is visible and the last working form
   remains available. Correct the draft before applying it.

### Editors and execution

- **Palette and properties.** Open a sample with the eye icon. Compare
  insertion with and without sample data. Check option labels, validators
  and styles in both the canvas and the runtime.
- **Vue and JSON.** Edit a static field title in **Form.vue**, apply it and
  check the canvas and **Vue TSX**. Keep the field key when moving it. Leave
  a TSX edit pending, change the canvas and check the conflict before applying.
  In **Project JSON files → Business**, apply a rule change and check its
  visual editor. Repeat in reverse. Save and apply a simulator scenario
  before checking `ruleScenarios.json`.
- **Languages.** Edit a value in Preview and switch the form language.
  Check the value survives. In the [translation workshop](http://127.0.0.1:3004/?demo=business&bundle=business&translations=1),
  inspect an inherited title, translate an option and preview a CSV import.
  Check the stored option value is unchanged after applying and undoing.
- **Actions and approvals.** Follow the [six-button exercise](./manager/vue/docs/guide/action-walkthrough.md).
  Compare the property panel, action tree and JSON after editing a branch.
  Inspect the simulation trace, then run the [travel scenario](./examples/designer-playground/README.md#travel-request-example)
  with the supplied local endpoints to check the actual request mappings.
  Reopen a project archive to verify the applied definitions.

After building the affected packages, run these focused suites from the root.

```bash
pnpm test examples/designer-playground/src/__tests__/{preview-source,business-*,action-acceptance,translation-manager,travel-actions}.spec.ts
pnpm test examples/designer-playground/src/__tests__/{markup,document-languages,advanced-settings}.spec.ts
```

For changes to optional imports or editor loading, also run the
[profile builds and size checks](#size-budgets).

## Tests

**Vitest** tests (root config [`vitest.config.mts`](./vitest.config.mts),
jsdom environment + `@vue/test-utils`).

```bash
pnpm test               # vitest run — the whole repo
pnpm test:watch         # vitest --watch
pnpm --filter @formivue/example-vite-usage test   # engine playground suite
```

What `pnpm test` covers:

| Suite                          | Content                                                                   |
| ------------------------------ | ------------------------------------------------------------------------- |
| `manager/*`                    | engine unit tests: reactive, core, validator, json-schema, vue…           |
| `design/*`                     | widgets, settings panel, setters, transformer, a11y                       |
| `design/formivue-runtime`      | standalone schema rendering, row edits and submission                     |
| `design/data-model`            | project drafts, archives, reconciliation, JSON editor and preview session |
| `examples/designer-playground` | designer integration with the canvas, preview, charts and tables          |
| `examples/vite-usage`          | engine playground, validation bridges and a11y                            |
| load/wiring                    | load tests and wiring tests across the two roots                          |
| **a11y**                       | `axe-core` gate — 0 violations tolerated on the repo's code               |

The a11y gates live inside the suites (`a11y.spec.ts`,
`playground.spec.ts` of the Vite example): a component that introduces an
axe violation **fails** `pnpm test`.

Wiring smoke (workspace `workspace:*` resolutions → `manager/`, unique
`@formivue/reactive` instance, ESM `createForm` runtime):

```bash
pnpm check:formivue     # focused run of scripts/__tests__/wiring.spec.ts
```

## Quality: lint, format, typecheck

```bash
pnpm lint          # = meta:check + eslint . (flat config eslint.config.mjs)
pnpm format        # prettier --write .
pnpm format:check # prettier --check . (CI gate)
pnpm typecheck     # manager, design packages and demos, including Vue SFCs
pnpm knip          # report unused files and dependencies
```

- `pnpm lint` starts with **`meta:check`**: the gate fails if any
  `package.json` diverges from [`package-meta.json`](./package-meta.json)
  — after a version bump, always follow up with `pnpm meta:sync`;
- `pnpm typecheck` checks the `manager/` and `design/` packages and every app
  (`tsc --noEmit`), plus `vue-tsc` on the engine and chart demos;
- pre-commit: [`simple-git-hooks`](./package.json) → `lint-staged`
  (`eslint --fix` + `prettier` on the changed files).

## Demos & playgrounds

Two families, two roots:

**Designer** (`design/`, Vite apps of the reference scenario — palette,
tree, canvas, properties panel, JSON export):

| Script                               | URL                   |
| ------------------------------------ | --------------------- |
| `pnpm start:playground`              | http://127.0.0.1:3004 |
| `pnpm start:charts`                  | http://127.0.0.1:3005 |
| `pnpm start:basic`                   | http://127.0.0.1:3000 |
| `pnpm start:multi-workspace`         | http://127.0.0.1:3001 |
| `pnpm start:sandbox`                 | http://127.0.0.1:3002 |
| `pnpm start:sandbox-multi-workspace` | http://127.0.0.1:3003 |

The start commands build the selected demo’s dependencies. The four small
studios save workspace trees locally and download them as JSON. The designer
playground exports a combined schema, separate documents, Vue source and a
project archive. Its **Templates** menu offers the
same three projects as **Designer form** in the engine demo.

Use `?mode=advanced` for advanced controls, `?mode=charts` to include charts,
`?demo=variants` for the model editor demo, or `?mode=live-documents` for
the live document example. To [build without Unovis](./examples/designer-playground/README.md#advanced-controls-without-unovis),
run `pnpm install:advanced` and `pnpm build:advanced` from a fresh checkout.
Use the full install for the complete harness.

**Engine** (`manager/`, inherited from the form manager):

| Script                 | Content                      | URL                   |
| ---------------------- | ---------------------------- | --------------------- |
| `pnpm demo:playground` | engine Vite playground       | http://127.0.0.1:5174 |
| `pnpm demo:docs`       | vitepress site (guide + API) | http://127.0.0.1:5175 |
| `pnpm demo:all`        | both demos                   | 5174 + 5175           |

The helper script
([`scripts/launch-demos.sh`](./scripts/launch-demos.sh)) binds to the loopback interface. Set `FORMIVUE_NO_BUILD=1` to reuse existing builds. To change the ports, run

```bash
FORMIVUE_DEMO_PORT=6174 FORMIVUE_DOCS_PORT=6175 pnpm demo:all
```

## Version bumping

The repo runs a **single version** across publishable
packages, the root and the examples. The version is declared
**once** in [`package-meta.json`](./package-meta.json) (single source:
`version`, `repository`, `bugs`, `homepage`, `author`, `license`).

```bash
pnpm meta:sync     # propagates version + metadata to the workspace package.json files
pnpm meta:check    # gate: fails if a package.json diverges (chained into pnpm lint)
```

Versioning is driven by [changesets](https://github.com/changesets/changesets)
([`.changeset/`](./.changeset)):

- All published `@formivue-design/*` and `@formivue/*` libraries are in the
  Changesets `fixed` group and version together. The architecture test
  checks this against the workspace manifests.
- the examples (private) are not versioned by changesets
  (`privatePackages.version: false`) — their version line is set by
  `meta:sync`;
- produced versions are **stable**; to open a pre-release line:
  `pnpm changeset pre enter beta`.

### Full bump flow

1. **Document the release** — for every PR that deserves a changelog
   entry, add a changeset:

   ```bash
   pnpm changeset          # interactive: package selection + type (major/minor/patch)
   ```

   A changeset is a markdown file under `.changeset/` listing the impacted
   packages and the bump level; it is consumed by `changeset version`.

2. **Consume the changesets**:

   ```bash
   pnpm changeset:version   # changeset version — bumps the fixed group + CHANGELOG.md
   ```

3. **Realign the single source** — `changeset version` has written the new
   version into the publishable `package.json` files:

   ```bash
   # edit package-meta.json → "version": "<new single version>"
   pnpm meta:sync           # realigns root + examples on the same version
   pnpm meta:check          # must pass
   ```

4. **Verify then publish** (see [Publishing](#publishing)).

## Publishing

```bash
pnpm changeset:publish    # = changeset publish — publishes to npm (access: public)
```

- publishes the packages of the `fixed` group, each with its `dist/`
  (`files: ["dist"]`, `exports`, `.d.mts`);
- requires an authenticated **npm token** (`NPM_TOKEN` — local login via
  `npm login`, or a secret in CI);
- `commit: false` in the changesets config: `changeset version` **does
  not commit** — committing versions + changelogs stays an explicit step;
- git tags are not pushed automatically by changesets.

Recommended release order:

```bash
pnpm harness                                                   # check the release candidate
pnpm changeset:version                                          # consume the changesets
# edit package-meta.json + pnpm meta:sync                       # realign the single version
pnpm install --lockfile-only                                    # refresh workspace resolutions if needed
pnpm install --frozen-lockfile
pnpm harness                                                    # rebuild and verify the release
pnpm changeset:publish                                          # publish to npm
git commit -am "chore(versions): <version>" && git push           # + optional tag
```

## Project harness and continuous integration

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs on pushes
and pull requests targeting `main`. It selects the Node and pnpm versions
from `package.json`, installs the lockfile, and runs the same harness you
can run locally from the repo root:

```bash
pnpm install --frozen-lockfile
pnpm harness
```

The separate `dependency-audit` job runs `pnpm audit --audit-level low` against
the workspace lockfile, including development dependencies. Any advisory or
registry failure fails the job. Run `pnpm audit --prod` for the production
subset, which includes the demos. Both commands require registry access.

The harness stops at the first failing command and reports its name. Once
dependencies are installed, it runs locally without starting a demo server
or downloading a browser.

```text
lint (incl. meta:check)
  → format:check
  → build (packages + Vite apps)
  → size:build → size:check
  → build:profiles → size:profiles → size:charts
  → knip (unused files and dependencies)
  → typecheck
  → test (workspaces, workspace wiring, Vite example and a11y)
  → build:docs (vitepress)
```

For a focused run of the designer export to runtime scenario after building
the workspace packages:

```bash
pnpm test design/formivue-vue/src/__tests__/schema-flow.spec.ts
pnpm test design/formivue-runtime/src/__tests__/schema-flow.spec.ts
```

### Coding agents

Start Claude Code, OpenCode or Codex from the repository root. The shared
project instructions live in [AGENTS.md](./AGENTS.md). OpenCode and Codex
discover it directly. Claude Code loads it through [CLAUDE.md](./CLAUDE.md),
including on versions that rely on that entry point. Use `pnpm harness` for
verification in all three tools. Keep shared instructions in `AGENTS.md` and
architecture rules in [ARCHITECTURE.md](./ARCHITECTURE.md).

PRs follow the **conventional commits** title convention
([`check-pr-title.yml`](./.github/workflows/check-pr-title.yml)) and
commit messages are checked by
[`commitlint.yml`](./.github/workflows/commitlint.yml).

## Pre-pull-request checklist

```bash
pnpm harness           # same checks as CI
pnpm changeset         # a changeset if the change deserves a changelog entry
```

## Size budgets

After a frozen install and `pnpm build`, run these commands from the root.
Repeat both after rebuilding changed packages. The first command rebuilds
the two demos with Vite manifests. The second reads the existing builds.

```sh
pnpm size:build
pnpm size:check
```

To build and check all four fixed designer profiles locally, run:

```sh
pnpm build:profiles
pnpm size:profiles
```

CI also runs each profile in a separate clean checkout. To reproduce one
matrix job, run these commands **before installing dependencies** in a fresh
copy of the repository. Replace `light` with `standard`, `business` or `full`
as needed.

```sh
node scripts/isolated-profile.mjs light
node scripts/size-check.mjs light
```

The filtered frozen install includes root tooling. The job checks the pnpm
store inside node_modules for excluded engines and checks that excluded
workspaces produced no builds. Vite applies [the profile policy](scripts/profile-policy.mjs)
to every emitted chunk, including lazy imports. It records workspace and
package names in `examples/designer-playground/profiles/<profile>/dist/.vite/profile.json`.
The profile budget caps the number of unique bundled package names (including
`@formivue/flow` when present). Only Full may copy editor assets.

Run `pnpm size:charts` after the workspace build to measure compressed JS
across all chunks of each chart profile. Vite checks emitted modules for
unexpected ELK, TopoJSON, Leaflet and MapLibre code and verifies that the
expected engines remain dynamic entries. These totals include lazy chunks.

The `size:check` command compares results with [the reference measurements](scripts/size-baseline.json).
It allows 5% growth per byte metric and no increase in the external package
count. Review changes to the reference explicitly when accepting a new budget.
Use the same Node and pnpm versions and compare each demo to its own baseline.
The playground minifies JavaScript and CSS for standalone and profile builds.
The structure, data model, schema, translation and connector editors publish
minified ESM with source maps.

The shared editor adds one bundled dependency, `jsonc-parser`, to all four
profiles. Its token checks prevent duplicate properties and lossy numbers
from reaching the tree. Profile checks require the shared editor and parser,
exclude the connector builder in Light and Standard and allow Monaco only in
Full.

- `external` counts distinct installed package names reachable through
  `dependencies` per workspace, excluding Formivue and type declarations.
  Shared dependencies can appear in several counts. Peer, optional and
  development edges are excluded.
- `static` follows the Vite entry for index.html, static imports and associated
  CSS once per file. Dynamic imports can run during startup, so actual network
  transfers depend on the application.
- `total` includes all emitted JS and CSS under assets. Gzip sizes sum files
  compressed individually. The largest JS file has its own gzip budget.
- `monacoBytes` measures files copied under editor-assets/monaco on disk.
