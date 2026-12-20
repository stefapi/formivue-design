# @formivue-design/basic-example

Build a small form with custom Field and Card components. This studio uses the plain text JSON viewer.

## Getting started

Run from the repository root. The start script builds the required workspaces.

```sh
pnpm install --frozen-lockfile
pnpm start:basic
```

Open [the demo](http://127.0.0.1:3000/).

## Try it

1. Select the sample field. Change its title or default value. Clear the
   default to see the placeholder. Drag a Card onto the canvas and add a field.
2. Open **Preview** and edit a field. Its ID and trial value appear in the
   JSON below. **Reset values** restores the canvas defaults. **Download
   values** saves `preview-values.json` for this preview only. Trial inputs
   are temporary and stay out of the saved canvas.
3. Switch to **JSON tree view** to inspect the active canvas in a textarea.
   The JSON view is read-only.
4. Choose **Save** to store the current workspace in this browser.
   Reload the page to restore your work. **Export JSON** downloads
   `basic.json` with the version, demo ID and workspace trees.

The download describes the custom canvas. Use the [designer playground](../designer-playground/README.md)
to export a form schema for the standard renderer.

[Studio configuration](./src/main.ts) · [Canvas components](../shared/canvas.ts) · [Views and storage](../shared/studio.ts)
