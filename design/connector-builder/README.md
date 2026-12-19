# @formivue-design/connector-builder

A controlled Vue editor for versioned REST definitions. It accepts a field
catalog, emits a fresh document for each edit and never sends requests.

## Installation

```sh
npm install @formivue-design/connector-builder vue@^3.5.0 @formivue/connectors
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ConnectorBuilder } from '@formivue-design/connector-builder'
import '@formivue-design/connector-builder/styles.css'
import type { ConnectorDocument } from '@formivue/connectors'

const document = ref<ConnectorDocument>({ version: '1.0', connectors: [] })
const fields = [{ path: 'city', label: 'City', options: true }]
</script>

<template>
  <ConnectorBuilder v-model="document" :fields="fields" locale="en" />
</template>
```

Use `validConnectorDraft(document, fields)` before saving. Set
`options: false` for fields without choice support. The editor supports
English, French and Spanish.

By default all connectors are editable. Set `activeConnectorId` to a matching
ID to show one editor while keeping the full document in `v-model`. A custom
`#navigation="{ add }"` slot replaces the default add button. Call `add()`
to append a blank draft, or use the slot's `addFrom(preset)` with a
`RestConnector` excluding its ID. Select the generated ID when handling
the updated document.

In the designer add a Select field, open **Connectors**, then **Add
connector**. Use GET with `/formivue-cities.json`, choose **Choices** and
select the field. Enter `cities` for the JSON path, `name` for the label
and `id` for the value. Apply the document, open **Preview** and choose
**Run**. The example uses a local asset. The playground supports scalar
fields outside repeating rows. Review the endpoint and parameter sources
before running a connector from an imported project.

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/design/connector-builder) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
