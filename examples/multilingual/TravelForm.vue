<script setup lang="ts">
import { onUnmounted, toRef } from 'vue'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { useDocumentPreview } from '@formivue-design/data-model'
import { parseFormDocuments } from '@formivue-design/formivue-transformer'
import ui from './ui.json?raw'
import dataSchema from './data.schema.json?raw'
import data from './data.json?raw'

const props = defineProps<{ locale?: string }>()
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })
const {
  document: session,
  apply,
  clear,
} = useDocumentPreview({
  locale: toRef(props, 'locale'),
})
apply(parseFormDocuments({ ui, dataSchema, data }))
onUnmounted(clear)
</script>

<template>
  <FormProvider v-if="session" :form="session.form">
    <FormLayout v-bind="session.formProps">
      <SchemaField :schema="session.schema" :scope="session.scope" />
    </FormLayout>
  </FormProvider>
</template>
