# @formivue-design/code-editor

Optional Vue editor for Formivue settings, JSON views and reactions.
Install alongside `@formivue-design/vue-settings-form`. Applications using
the plain textarea can omit this package and its build step entirely.

## Installation

```sh
npm install @formivue-design/code-editor @formivue-design/vue-settings-form vue@^3.5.0
```

The editor requires `@formivue/reactive-vue@^3.1.0` as a peer.

## Usage

```ts
import { codeEditor, setNpmCDNRegistry } from '@formivue-design/code-editor'
import type { App } from 'vue'

export function installEditor(app: App) {
  setNpmCDNRegistry('/editor-assets', 'monaco/vs')
  app.use(codeEditor)
}
```

Install before mounting. Keep existing imports of `MonacoInput` from
`vue-settings-form` to support either mode. The extension exposes
`id` and `settings` for the common registry. The Vue plugin also enables
nested expression inputs and reaction declarations. Import the concrete
`MonacoInput` and `Monaco` type from this package for direct loader access.
The legacy settings loader is available after installation. Monaco shares
its asset location across the page.

## Build assets

Use the Node entry point in your build script. The destination is the public
directory served by the application. The optional second argument, `declarationsRoot`, is a
directory containing the built core, shared, path and validator packages
for reaction autocomplete.

```ts
import { copyCodeEditorAssets } from '@formivue-design/code-editor/assets'

copyCodeEditorAssets('./public')
```

This copies Monaco, its license and notices under `editor-assets/monaco`.
The plugin defaults to local assets. Babel parses expressions, and Prettier
loads on demand for JavaScript and TypeScript formatting. Include the
package's dist directory in your Tailwind sources. See the
[playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/vite.config.mts) and the
[plain editor demo](https://github.com/stefapi/formivue-design/blob/main/examples/basic/vite.config.mts).

The package build bundles Monaco's ESM sources with the installed DOMPurify.
Use the generated assets to avoid shipping the older sanitizer embedded in
Monaco's prebuilt editor. Rebuild and refresh deployed assets after updates.

## Additional entry points

- `@formivue-design/code-editor/assets` — Copy the local Monaco files from a Node.js build script.

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/design/code-editor) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
