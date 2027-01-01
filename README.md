# <img src="./branding/formivue-mark.svg" alt="" width="32" height="32" /> Formivue

[![CI status](https://github.com/stefapi/formivue-design/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/stefapi/formivue-design/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

**A drag-and-drop form designer and schema-driven form engine for Vue 3.5.**

[Quick start](#quick-start) · [Travel example](#try-the-travel-request) · [Demos](#demos) · [Render a form](#render-a-form) · [Documentation](#documentation) · [Contributing](#contributing)

## Purpose

Formivue lets you design a form visually, export it as JSON and render it in a
Vue application. You can also build forms directly with the headless engine.

- **Design visually.** Search the palette, preview a component and insert it
  with or without sample data. Configure options, validation and appearance
  in the properties panel.
- **Edit the source.** Move between the canvas, generated Vue templates and
  TSX. Review the UI, data schema, test values and business JSON in one place.
- **Translate a form.** Set its languages, translate field labels, nested
  options and columns, then review coverage or exchange translations as CSV.
- **Automate a process.** Calculate totals with reactions, validate fields,
  call connectors and route approvals. Build a button action once and reuse
  it across the form. Simulate a sequence and inspect each step.
- **Render independently.** Use the Vue runtime with standard controls or
  register advanced components and charts as needed.

## Quick start

To build from source and open the designer, use Node.js 24 and pnpm 10.34.11.

```bash
git clone https://github.com/stefapi/formivue-design.git
cd formivue-design
pnpm install --frozen-lockfile
pnpm start:playground
```

Open the [designer playground](http://127.0.0.1:3004/), then drag a field onto
the canvas. Click **Preview** to try it. The toolbar shows **Designer** while
the preview follows your canvas. You can start here without generating JSON.

## Try the travel request

Open the [travel request in the Business playground](http://127.0.0.1:3004/?demo=business&bundle=business).
With a fresh example, use the version selector beside **Preview** to compare
the same process with different layouts and budgets.

| Preview source   | What to look for                      | Amount |
| ---------------- | ------------------------------------- | -----: |
| Designer         | Camille Martin’s trip details         |   €320 |
| Variant · Madrid | Nora Benali’s mission budget          |   €720 |
| Draft · Madrid   | The same layout with revised expenses | €1,440 |
| Variant · Paris  | Hugo Perrin’s site audit              |   €380 |
| Draft · Paris    | The audit with revised expenses       |   €840 |

Selecting a draft opens it without applying it to the project. Choose
**Designer** to return to the canvas. Editing the canvas also restores the
live preview.

In **Preview**, change the traveller’s name and switch **Form language**
between English, French and Spanish. The name stays in place. Follow the
[travel test guide](./examples/designer-playground/README.md#travel-request-example)
to test a quote, attach a receipt and follow the approval route with local
connectors.

## Demos

Run these commands from the repository root after installing dependencies.
Each command builds the workspace packages used by its demo.

| Demo                             | Command                              | Open locally                                                                                                                                               |
| -------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Designer canvas and preview      | `pnpm start:playground`              | [Standard](http://127.0.0.1:3004/) · [Advanced](http://127.0.0.1:3004/?mode=advanced) · [Advanced + charts](http://127.0.0.1:3004/?mode=charts)            |
| Data models and live updates     | `pnpm start:playground`              | [Variants](http://127.0.0.1:3004/?demo=variants) · [Live documents](http://127.0.0.1:3004/?mode=live-documents)                                            |
| Project templates                | `pnpm start:playground`              | [Leave request](http://127.0.0.1:3004/?demo=leave) · [Expenses](http://127.0.0.1:3004/?demo=expenses) · [Quality audit](http://127.0.0.1:3004/?demo=audit) |
| Custom designer                  | `pnpm start:basic`                   | [Single canvas](http://127.0.0.1:3000/)                                                                                                                    |
| Multiple workspaces              | `pnpm start:multi-workspace`         | [Two canvases](http://127.0.0.1:3001/)                                                                                                                     |
| Iframe designer                  | `pnpm start:sandbox`                 | [One frame](http://127.0.0.1:3002/)                                                                                                                        |
| Multiple iframe workspaces       | `pnpm start:sandbox-multi-workspace` | [Two frames](http://127.0.0.1:3003/)                                                                                                                       |
| Charts and filters               | `pnpm start:charts`                  | [Chart gallery](http://127.0.0.1:3005/)                                                                                                                    |
| Form engine and schema rendering | `pnpm demo:playground`               | [Engine playground](http://127.0.0.1:5174/)                                                                                                                |

See the [development guide](./DEVELOPMENT.md#demos--playgrounds) for the other
examples and the local documentation site.

## Render a form

Use `@formivue/core` for form state, `@formivue/vue` for Vue bindings and
`@formivue-design/formivue-runtime` for the standard `Materials` registry.
The runtime runs independently of the designer. Use matching Formivue package
versions and see the [runtime setup guide](./design/formivue-runtime/README.md)
for installation, Tailwind and theme tokens.

```vue
<script setup lang="ts">
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'

const form = createForm()
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })

const schema = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      title: 'Name',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  },
} as const
</script>

<template>
  <FormProvider :form="form">
    <FormLayout>
      <SchemaField :schema="schema" />
    </FormLayout>
  </FormProvider>
</template>
```

## Documentation

| Resource                                                                                                                | Covers                                                        |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Vue guides](./manager/vue/docs/guide/index.md)                                                                         | Form state, fields, effects, validation and schema rendering  |
| [Designer playground](./examples/designer-playground/README.md)                                                         | Canvas editing, variants, reconciliation and project archives |
| [Button actions](./manager/vue/docs/guide/action-walkthrough.md) and [reactions](./manager/vue/docs/guide/reactions.md) | Sequences, conditions, calculations and simulation            |
| [Translation workshop](./examples/designer-playground/README.md#translation-workshop)                                   | Language settings, coverage and CSV review                    |
| [Extension profiles](./examples/designer-playground/README.md#extension-profiles)                                       | Choosing Light, Standard, Business or Full                    |
| [Data model API](./design/data-model/README.md)                                                                         | Project sessions, drafts and preview integration              |
| [Advanced components](./design/shadcn-advanced-runtime/README.md) and [charts](./design/charts-runtime/README.md)       | Extending the runtime registry                                |
| [Architecture](./ARCHITECTURE.md)                                                                                       | Package boundaries and the designer-to-runtime contract       |
| [Development guide](./DEVELOPMENT.md)                                                                                   | Builds, tests, demos and publishing                           |
| [Changelog](./CHANGELOG.md)                                                                                             | Changes by release                                            |

## Contributing

Report bugs and propose features in [GitHub Issues](https://github.com/stefapi/formivue-design/issues).
Before opening a pull request, read the [contribution guide](./.github/CONTRIBUTING.md)
and run the same checks as CI from the repository root.

```bash
pnpm harness
```

## FAQ

**Which files should I export?**

Use **Export canvas** for a combined `formivue-schema.json` with the current
layout and fields. Use `ui.json`, `data.schema.json` and `data.json` to transfer
a separate UI, schema and test values.
Use `formivue.project.json` to reopen the full designer project with its canvas,
variants, model drafts and applied business definitions. See the [designer playground guide](./examples/designer-playground/README.md#data-model-workflow).

**How do I render a form supplied by a user or an external source?**

Use the [restricted document import APIs](./design/formivue-transformer/README.md#separate-ui-schema-and-data-documents).
Enable JavaScript reactions and expressions only for documents you trust.

## License

Formivue is distributed under the [MIT License](./LICENSE).
