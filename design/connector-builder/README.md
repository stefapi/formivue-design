# @formivue-design/connector-builder

A controlled Vue editor for versioned REST definitions. It accepts a field
catalog, emits a fresh document for each edit and never sends requests.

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

In the designer add a Select field, open **Connectors**, then **Add
connector**. Use GET with `/formivue-cities.json`, choose **Choices** and
select the field. Enter `cities` for the JSON path, `name` for the label
and `id` for the value. Apply the document, open **Preview** and choose
**Run**. The example uses a local asset. The playground supports scalar
fields outside repeating rows. Review the endpoint and parameter sources
before running a connector from an imported project.
