# @formivue-design/data-schema-advanced

Document contracts for the advanced controls, layout containers and workflows.
The extension tells the transformer which fields the components edit and
which document properties they can read. It also checks table columns and
row keys and updates binding references when paths change.

## Installation

```sh
npm install @formivue-design/data-schema-advanced @formivue-design/formivue-transformer
```

## Usage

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

[Source](https://github.com/stefapi/formivue-design/tree/main/design/data-schema-advanced) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
