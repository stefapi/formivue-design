# @formivue-design/core

Build a visual editor around an observable tree. The engine tracks workspaces, selection, drag operations and undo history. Use the Vue package to render the canvas.

## Installation

```sh
npm install @formivue-design/core
```

Formivue peer dependencies are `@formivue/json-schema@^3.1.0`, `@formivue/path@^3.1.0`, `@formivue/reactive@^3.1.0`.

## Usage

- **Observable models** — `Engine` (root), `Workspace` (open forms),
  `Viewport` (visible rectangle), `History` (undo/redo via snapshots),
  `TreeNode` (the design tree) and the associated operations.
- **Events** — subscribe to events such as `SelectNodeEvent` and `DragNodeEvent` through `engine.subscribeWith`.
- **Drivers & shortcuts** — the `*Driver`s listen to the DOM and dispatch to
  the engine; the shortcuts (undo/redo, copy/paste, duplicate, delete)
  are wired at the engine level, independently of the rendering framework.
- **`TransformHelper`** — tree transformation helpers
  (move/duplicate/remove…) used by the material behaviors.
- **`GlobalRegistry`** — registries of material behaviors, resources
  (palette) and messages/locales.

## Example

```ts
import { createDesigner } from '@formivue-design/core'

const engine = createDesigner()
const workspace = engine.workbench.ensureWorkspace({ id: 'form-1' })
const tree = workspace.operation.tree
```

The formivue bridge (JSON schemas ⇄ tree) lives in
[`@formivue-design/formivue-transformer`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-transformer); the complete
materials in [`@formivue-design/formivue-vue`](https://github.com/stefapi/formivue-design/tree/main/design/formivue-vue).

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/design/core) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
