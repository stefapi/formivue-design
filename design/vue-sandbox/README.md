# @formivue-design/vue-sandbox

**Sandbox** is a same-origin preview iframe for trusted content and assets only.
It shares the parent page's origin and receives references to the designer and
workspace. Load only scripts, styles and schemas you would trust to run in the
parent page. For untrusted previews, use a separate origin and exchange only
validated, serializable messages.

## Installation

```sh
npm install @formivue-design/vue-sandbox vue@^3.5.0
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/shared`, `@formivue-design/vue`.

## Usage

- `Sandbox` renders a full-size iframe. Pass asset URLs through
  `cssAssets` and `jsAssets` and application data through `scope`.
- `useSandbox(props)` returns the iframe ref. On mount it writes the
  document and exposes the host designer, workspace and supplied scope to
  the frame as direct references.
- Frame code reads the supplied scope with `useSandboxScope()` and
  mounts the Vue preview with `renderSandboxContent(render)`. The
  examples share the host's designer and reactive instances.

## Example

Serve both assets from the host application. The JavaScript bundle is the frame entry point and must mount the preview.

```vue
<script setup>
import { Sandbox } from '@formivue-design/vue-sandbox'
</script>

<template>
  <Sandbox
    :css-assets="['/assets/app.css']"
    :js-assets="['/assets/app.bundle.js']"
  />
</template>
```

See the complete examples in [`examples/sandbox`](https://github.com/stefapi/formivue-design/tree/main/examples/sandbox) and
[`examples/sandbox-multi-workspace`](https://github.com/stefapi/formivue-design/tree/main/examples/sandbox-multi-workspace).

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/vue-sandbox) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/vue-sandbox) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
