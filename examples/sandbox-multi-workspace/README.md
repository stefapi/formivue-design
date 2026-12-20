# @formivue-design/sandbox-multi-workspace-example

Compare two workspaces rendered in separate same-origin iframes. Each canvas has its own tree, selection and history.

## Getting started

Run from the repository root. The start script builds the required workspaces.

```sh
pnpm install --frozen-lockfile
pnpm start:sandbox-multi-workspace
```

Open [the demo](http://127.0.0.1:3003/).

## Try it

1. Select the sample field. Change its title or default value. Clear the
   default to see the placeholder. Drag a Card onto the canvas and add a field.
2. Open **Preview** and edit a field. Its ID and trial value appear in the
   JSON below. **Reset values** restores the canvas defaults. **Download
   values** saves `preview-values.json` for this preview only. Trial inputs
   are temporary and stay out of the saved canvas.
3. Switch to **JSON tree view** to inspect the active canvas in the bundled Monaco editor.
   The JSON view is read-only.
4. Choose **Save** to store both workspaces together in this browser.
   Reload the page to restore your work. **Export JSON** downloads
   `sandbox-multi-workspace.json` with the version, demo ID and workspace trees.

The download describes the custom canvas. Use the [designer playground](../designer-playground/README.md)
to export a form schema for the standard renderer.

[Studio configuration](./src/main.ts) · [Canvas components](../shared/canvas.ts) · [Views and storage](../shared/studio.ts)

## Frame integration

The [frame entry](./src/sandbox.ts) loads a local Vue runtime and shares
the host designer and reactive instances through the [Sandbox component](../../design/vue-sandbox/README.md).
Use trusted content only. Both frames and the host share the same origin.
The start command rebuilds the frame bundle.
