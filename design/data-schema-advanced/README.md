# @formivue-design/data-schema-advanced

Document contracts for the advanced controls, layout containers and workflows.
The extension tells the transformer which fields the components edit and
which document properties they can read. It also checks table columns and
row keys and updates binding references when paths change.

## Installation

```sh
npm install @formivue-design/data-schema-advanced
```

The example imports `@formivue-design/formivue-transformer` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/formivue-transformer
```

## Dependencies

- **Installed by npm** — `@formivue-design/formivue-transformer`, `@formivue/core`, `@formivue/json-schema`.

## Usage

Use the contract registry to check bindings against a data schema before mounting advanced controls.

```ts
import { advancedDocumentContracts } from '@formivue-design/data-schema-advanced'
import {
  type FormDocuments,
  compileFormDocuments,
  createDocumentContractRegistry,
} from '@formivue-design/formivue-transformer'

const contracts = createDocumentContractRegistry([advancedDocumentContracts])
export function compile(documents: FormDocuments) {
  return compileFormDocuments(documents, { contracts })
}
```

Use the same registry when generating, compiling or reconciling documents.
The [advanced runtime](https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/README.md) provides the
Vue rendering registry. See the
[document contract guide](https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/README.md#component-contracts)
for how to combine extensions.

DataTable resolves and validates leaf keys across all nested column groups.
Use `bindings.rows.columnPaths` for row-relative aliases. Renaming a field
updates its leaf key or the corresponding alias path while preserving
group titles and translations.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/data-schema-advanced) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/data-schema-advanced) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
