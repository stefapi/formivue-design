<template>
  <DemoSection
    id="demo-designer-schema"
    :index="5"
    :kicker="t('Designer · JSON Schema')"
    :title="t('Render a designer form')"
    :apis="['Materials', 'FormActionProvider', 'x-actions']"
    :code="
      JSON.stringify(
        { ...(selected ?? exportedForm), schema: activeSchema },
        null,
        2,
      )
    "
  >
    <template #description>
      {{
        t(
          'This form uses the same components as the designer preview. Try the nested choices, panel defaults and repeating-list controls.',
        )
      }}
    </template>

    <label class="mb-4 grid gap-1 text-sm font-medium text-slate-800">
      {{
        message([
          'Form example',
          'Exemple de formulaire',
          'Ejemplo de formulario',
        ])
      }}
      <select
        v-model="choice"
        class="rounded-lg border border-slate-300 bg-white p-2"
        data-testid="project-template"
      >
        <option value="">
          {{
            message([
              'Layouts and lists',
              'Mise en page et listes',
              'Diseño y listas',
            ])
          }}
        </option>
        <option v-for="sample in templates" :key="sample.id" :value="sample.id">
          {{ sample.title }}
        </option>
      </select>
    </label>
    <p
      v-if="selected"
      class="mb-4 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-900"
    >
      {{ selected.description }}
    </p>
    <FormProvider :key="choice" :form="form">
      <FormActionProvider :locale="exampleLanguage" :options="actionOptions">
        <FormLayout v-bind="exportedForm.form">
          <SchemaField :schema="activeSchema" :scope="languageScope" />
        </FormLayout>
      </FormActionProvider>
    </FormProvider>
    <details
      v-if="submitted[choice]"
      class="mt-3 rounded-lg border p-3 text-sm"
      open
    >
      <summary class="cursor-pointer font-medium">
        {{
          message([
            'Last local submission',
            'Dernier envoi local',
            'Último envío local',
          ])
        }}
      </summary>
      <pre class="mt-2 max-h-56 overflow-auto">{{ submitted[choice] }}</pre>
    </details>

    <template #aside>
      <StateInspector :key="choice" :form="form" title="designerForm" />
    </template>
  </DemoSection>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { exampleLanguage, message } from '../../shared/language'
import { projectTemplates } from '@formivue-design/templates'
import { createRuleEngine } from '@formivue/rules'
import {
  createExampleSchemaScope,
  translateExampleSchema,
} from '../../shared/schema-language'
import { copy, t } from './copy'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider, type ISchema } from '@formivue/vue'
import {
  Materials,
  FormActionProvider,
} from '@formivue-design/formivue-runtime'
import DemoSection from './ui/DemoSection.vue'
import StateInspector from './ui/StateInspector.vue'

const choice = ref('')
const templates = computed(() => projectTemplates(message))
const selected = computed(() =>
  templates.value.find((item) => item.id === choice.value),
)
const forms = new Map<string, ReturnType<typeof createForm>>()
const form = computed(() => {
  const id = choice.value
  if (!forms.has(id)) forms.set(id, createForm())
  return forms.get(id)!
})
watch(selected, (sample, _, cleanup) => {
  if (!sample) return
  const engine = createRuleEngine({ form: form.value, rules: sample.rules })
  engine.start()
  cleanup(() => engine.stop())
})
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })

const block = (
  component: string,
  props: Record<string, unknown> = {},
  properties?: ISchema['properties'],
): ISchema => ({
  type: 'void',
  'x-component': component,
  'x-component-props': props,
  properties,
})

const input = (title: string): ISchema => ({
  type: 'string',
  title,
  'x-decorator': 'FormItem',
  'x-component': 'Input',
})

const regions = [
  {
    label: 'Europe',
    value: 'europe',
    children: [
      {
        label: 'France',
        value: 'fr',
        children: [
          { label: 'Brittany', value: 'brittany' },
          { label: 'Normandy', value: 'normandy' },
        ],
      },
    ],
  },
]

const rowFields = { name: input('Name'), city: input('City') }

const controls = (list: string) => ({
  copy: block(`${list}.Copy`),
  remove: block(`${list}.Remove`),
  up: block(`${list}.MoveUp`),
  down: block(`${list}.MoveDown`),
})

const exportedForm = {
  form: {
    layout: 'vertical' as const,
    style: { display: 'flex', flexDirection: 'column', gap: '16px' },
  },
  schema: {
    type: 'object',
    properties: {
      layout: block(
        'FormLayout',
        { layout: 'horizontal', labelAlign: 'left', labelWidth: 105 },
        {
          card: block(
            'Card',
            { title: 'Location and rating' },
            {
              grid: block(
                'FormGrid',
                { maxColumns: 2, minWidth: 220, columnGap: 16, rowGap: 8 },
                {
                  location: block(
                    'FormGrid.GridColumn',
                    { gridSpan: 1 },
                    {
                      tree: {
                        type: 'string',
                        title: 'Region tree',
                        enum: regions,
                        'x-decorator': 'FormItem',
                        'x-component': 'TreeSelect',
                        'x-component-props': { treeDefaultExpandAll: true },
                      },
                      cascade: {
                        type: 'array',
                        title: 'Region path',
                        enum: regions,
                        'x-decorator': 'FormItem',
                        'x-component': 'Cascader',
                      },
                    },
                  ),
                  rating: block(
                    'FormGrid.GridColumn',
                    { gridSpan: 1 },
                    {
                      score: {
                        type: 'number',
                        title: 'Score',
                        default: 0,
                        'x-decorator': 'FormItem',
                        'x-component': 'Slider',
                        'x-component-props': {
                          min: -5,
                          max: 5,
                          step: 0.25,
                          showValue: false,
                        },
                      },
                    },
                  ),
                },
              ),
            },
          ),
        },
      ),
      space: block(
        'Space',
        { direction: 'vertical', size: 'middle' },
        {
          tabs: block(
            'FormTab',
            { activeKey: 'details' },
            {
              overview: block(
                'FormTab.TabPane',
                { tab: 'Overview' },
                {
                  note: block('Text', {
                    content: 'An exported form can be rendered directly.',
                  }),
                },
              ),
              details: block(
                'FormTab.TabPane',
                { tab: 'Details' },
                {
                  note: block('Text', {
                    format: 'text',
                    content: 'First line\n\nSecond line',
                  }),
                },
              ),
            },
          ),
          panels: block(
            'FormCollapse',
            { accordion: true, defaultOpenKeys: ['instructions'] },
            {
              notes: block(
                'FormCollapse.CollapsePanel',
                { header: 'Notes' },
                {
                  note: block('Text', {
                    content: 'Open this panel to close Instructions.',
                  }),
                },
              ),
              instructions: block(
                'FormCollapse.CollapsePanel',
                { header: 'Instructions' },
                {
                  note: block('Text', {
                    format: 'html',
                    content:
                      '<p>Edit <strong>any record</strong> below.</p><ul><li>Add or duplicate an item.</li><li>Use the table handle to reorder rows.</li></ul>',
                  }),
                },
              ),
            },
          ),
        },
      ),
      cards: {
        type: 'array',
        'x-component': 'ArrayCards',
        'x-component-props': {
          title: 'Contact card',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        default: [{ name: 'Alice', city: 'Rennes' }],
        items: {
          type: 'object',
          properties: { ...rowFields, ...controls('ArrayCards') },
        },
        properties: {
          add: block('ArrayCards.Addition', {
            title: 'Add a contact card',
            method: 'unshift',
          }),
        },
      },
      table: {
        type: 'array',
        'x-component': 'ArrayTable',
        default: [
          { name: 'Bruno', city: 'Caen' },
          { name: 'Camille', city: 'Nantes' },
        ],
        items: {
          type: 'object',
          properties: {
            sort: block(
              'ArrayTable.Column',
              { title: 'Reorder' },
              {
                handle: block('ArrayTable.SortHandle'),
              },
            ),
            details: block(
              'ArrayTable.Column',
              { title: 'Contact details', style: { padding: '8px' } },
              rowFields,
            ),
            actions: block(
              'ArrayTable.Column',
              { title: 'Actions', align: 'right' },
              controls('ArrayTable'),
            ),
          },
        },
        properties: {
          add: block('ArrayTable.Addition', {
            title: 'Add a table row',
            defaultValue: { city: 'Paris' },
          }),
        },
      },
    },
  } satisfies ISchema,
}
const languageScope = createExampleSchemaScope(copy)
const translatedSchema = computed(() =>
  translateExampleSchema(exportedForm.schema, copy),
)
// Capture an immutable snapshot for this example only. No transport is installed.
const submitted = ref<Record<string, string>>({})
const actionOptions = computed(() => {
  const id = choice.value
  return {
    onSubmit: (values: object) => {
      submitted.value[id] = JSON.stringify(values, null, 2)
    },
  }
})
const activeSchema = computed<ISchema>(() => {
  const schema = selected.value?.schema ?? translatedSchema.value
  return {
    ...schema,
    properties: {
      ...schema.properties,
      checkExample: {
        type: 'void',
        'x-component': 'Button',
        'x-component-props': { icon: 'ClipboardCheck' },
      },
      submitExample: {
        type: 'void',
        'x-component': 'Submit',
        'x-component-props': {
          icon: 'Send',
          label: message([
            'Submit locally',
            'Envoyer localement',
            'Enviar localmente',
          ]),
        },
        'x-actions': {
          version: 1,
          events: {
            click: [
              { id: 'submit', type: 'form.submit' },
              {
                id: 'saved',
                type: 'ui.notify',
                level: 'success',
                message: message([
                  'Snapshot saved in this tab.',
                  'Copie conservée dans cet onglet.',
                  'Copia guardada en esta pestaña.',
                ]),
              },
            ],
          },
        },
      },
      resetExample: {
        type: 'void',
        'x-component': 'Reset',
        'x-component-props': { icon: 'RotateCcw', variant: 'text' },
      },
    },
  }
})
</script>
