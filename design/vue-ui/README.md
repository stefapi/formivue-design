# @formivue-design/vue-ui

Use Vue 3 controls, dialogs, tables and form layout primitives with Reka UI and Tailwind CSS 4. The components work independently of the Formivue engine.

## Installation

```sh
npm install @formivue-design/vue-ui vue@^3.5.0
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@internationalized/date`, `@lucide/vue`, `class-variance-authority`, `clsx`, `reka-ui`, `tailwind-merge`.

## Quick start

Use the stylesheet and theme tokens in [Consumer theme](#consumer-theme) to style the controls.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Input } from '@formivue-design/vue-ui'

const name = ref('')
</script>

<template>
  <Input :value="name" placeholder="Name" @change="name = $event" />
</template>
```

## Consumer theme

Import the package stylesheet in the application's Tailwind 4 entry. It
registers the control classes. The application defines the theme tokens.
A standard form renderer can import its own stylesheet, which already
includes these sources.

```css
@import 'tailwindcss';
@import '@formivue-design/vue-ui/styles.css';

@theme inline {
  --color-background: var(--color-white);
  --color-foreground: var(--color-slate-900);
  --color-card: var(--color-white);
  --color-card-foreground: var(--color-slate-900);
  --color-popover: var(--color-white);
  --color-popover-foreground: var(--color-slate-900);
  --color-primary: var(--color-slate-900);
  --color-primary-foreground: var(--color-white);
  --color-secondary: var(--color-slate-100);
  --color-secondary-foreground: var(--color-slate-900);
  --color-muted: var(--color-slate-100);
  --color-muted-foreground: var(--color-slate-600);
  --color-accent: var(--color-slate-100);
  --color-accent-foreground: var(--color-slate-900);
  --color-destructive: var(--color-rose-600);
  --color-border: var(--color-slate-200);
  --color-input: var(--color-slate-300);
  --color-ring: var(--color-indigo-500);
}
```

Override the theme values in your application to support additional themes.

## "Form-friendly" contract

For the optional Formivue integration, install `@formivue/vue` and `@formivue/core`. Any control exposing `value` + `onChange(value)` is enough to be wired to a
`@formivue/vue` field:

```ts
import { connect, mapProps } from '@formivue/vue'
import { isVoidField } from '@formivue/core'
import { FormItemBase, Input } from '@formivue-design/vue-ui'

const FormItem = connect(
  FormItemBase,
  mapProps(
    { validateStatus: true, title: 'label', required: true },
    (props, field) => ({
      help: !isVoidField(field)
        ? field.selfErrors.length
          ? field.selfErrors
          : undefined
        : undefined,
      extra: field.description,
    }),
  ),
)

const MyInput = connect(Input, mapProps({ value: true }))
```

## Components

|                |                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| **chrome**     | `Button`, `Input`, `Password`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `Slider`, `NumberPicker`, `Select` |
| **overlay**    | `Tooltip`, `Popover`, `Dialog`, `Menu`                                                                       |
| **navigation** | `Collapsible`, `Tabs`                                                                                        |
| **data**       | `Tree`, `Table`, `DatePicker`, `DateRangePicker`, `TimePicker`, `TimeRangePicker`                            |
| **form**       | `FormItemBase`, `FormLayout` (+ injectable `FormLayoutKey`), `Space`, `Card`, `FormCollapse`, `FormTab`      |

Public → registry mapping: `Button` type `primary/default/text/link` →
cva variants `default/outline/ghost/link`, size `small/middle/large` →
`sm/default/lg`.

Date pickers combine the shadcn-vue outline button and popover with Reka UI's
Calendar or RangeCalendar. The calendar label follows the configured locale.
Time pickers use the shadcn-vue Input with `type="time"`. Date values are ISO
strings such as `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm` with `showTime`. Time values
use the native time format, and ranges store a pair of strings.

## HTTP transport

Hosts may provide an `HttpTransport` under `HttpTransportKey` for one Vue
subtree. `Upload` and `UploadDragger` use the injected XMLHttpRequest
constructor and default to the browser's native implementation. A custom
material can use the same transport without depending on the designer.

```ts
import { useHttpTransport } from '@formivue-design/vue-ui'

// Inside setup()
const transport = useHttpTransport()
const request = transport?.fetch ?? window.fetch.bind(window)
```

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/vue-ui) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/vue-ui) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
