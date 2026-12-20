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
  setLocale,
  apply,
  clear,
} = useDocumentPreview({
  locale: toRef(props, 'locale'),
})
apply(parseFormDocuments({ ui, dataSchema, data }))
onUnmounted(clear)
function chooseLanguage(event: Event) {
  setLocale((event.target as HTMLSelectElement).value)
}
</script>

<template>
  <FormProvider v-if="session" :form="session.form">
    <label
      v-if="props.locale === undefined && session.availableLocales.length > 1"
    >
      {{
        session.locale?.startsWith('fr')
          ? 'Langue du formulaire'
          : 'Form language'
      }}
      <select :value="session.locale" @change="chooseLanguage">
        <option
          v-for="code in session.availableLocales"
          :key="code"
          :value="code"
          :lang="code"
        >
          {{ new Intl.DisplayNames([code], { type: 'language' }).of(code) }}
        </option>
      </select>
    </label>
    <FormLayout v-bind="session.formProps">
      <SchemaField :schema="session.schema" :scope="session.scope" />
    </FormLayout>
  </FormProvider>
</template>
