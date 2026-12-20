# @formivue-design/data-schema-charts

Document contracts for chart rows, column mappings and filters. The
extension maps `bindings.rows` to the chart's data shape, checks the columns
declared in each row schema and updates mappings when paths change.

## Installation

```sh
npm install @formivue-design/data-schema-charts
```

The example imports `@formivue-design/formivue-transformer` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/formivue-transformer
```

## Dependencies

- **Installed by npm** — `@formivue-design/charts-runtime`, `@formivue-design/formivue-transformer`, `@formivue/json-schema`.

## Usage

Pass your UI and data schema to `compile` to validate chart bindings without mounting a chart.

```ts
import { chartDocumentContracts } from '@formivue-design/data-schema-charts'
import {
  type FormDocuments,
  compileFormDocuments,
  createDocumentContractRegistry,
} from '@formivue-design/formivue-transformer'

const contracts = createDocumentContractRegistry([chartDocumentContracts])
export function compile(documents: FormDocuments) {
  return compileFormDocuments(documents, { contracts })
}
```

The extension uses the `data-contract` export of
[`charts-runtime`](https://github.com/stefapi/formivue-design/blob/main/design/charts-runtime/README.md) for shared rules. Its
installation includes the chart runtime and Unovis. See the
[chart filter example](https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/README.md#bind-chart-filters-to-form-fields)
for declarative bindings and the
[playground](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/README.md) for the canvas
workflow.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/data-schema-charts) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/data-schema-charts) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
