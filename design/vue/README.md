# @formivue-design/vue

Vue 3.5 components and composables for the visual editor. The designer wraps
the engine from `@formivue-design/core` with canvas, workspace, resource and
settings panels.

## Installation

```sh
npm install @formivue-design/vue vue@^3.5.0 @formivue-design/core
```

Formivue peer dependencies are `@formivue/reactive@^3.1.0`, `@formivue/reactive-vue@^3.1.0`, `@formivue/vue@^3.1.0`.

## Usage

- Engine: `@formivue-design/core` manages the design tree.
- Reactivity: `observer` from `@formivue/reactive-vue`, `autorun`/`reaction` from
  `@formivue/reactive`.
- UI: register `@source '../node_modules/@formivue-design/vue/dist';` in
  the Tailwind entry and supply the [`vue-ui` theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md).
  Applications using the standard canvas materials can import
  `@formivue-design/formivue-vue/styles.css` for the material and runtime sources.

## Quick start

Create one engine per designer. Place the canvas inside the workbench to
give it access to the active workspace. This minimal shell accepts your
canvas through the default slot.

```vue
<script setup lang="ts">
import { Designer, Workbench } from '@formivue-design/vue'
import { createDesigner } from '@formivue-design/core'

const engine = createDesigner()
</script>

<template>
  <Designer :engine="engine">
    <Workbench>
      <slot />
    </Workbench>
  </Designer>
</template>
```

See the [designer playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/README.md)
for the panel wiring and preview registry.

## Resource tiles

Pass `onActivate(resource)` to ResourceWidget for button and keyboard
activation. Set `doubleClick` to require two mouse clicks. Keyboard activation
and touch taps still work. The optional `item(resource, tile)` scoped slot
can wrap the built-in tile and place other buttons beside it. Keep the
original tile in the returned tree so the drag driver can identify the source.

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/design/vue) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
