import { defineComponent, h, type PropType } from 'vue'
import { standardFamilies, type Bundle } from '../profiles'
import type { ChartProfile } from '../chart-features'
import type { TreeNode, ITreeNode } from '@formivue-design/core'
import { MonacoInput } from '@formivue-design/vue-settings-form'
import { useObserver } from '@formivue/reactive-vue'
import { message } from '../../../shared/language'
import { layoutAssignment, parseMarkup, printLayout } from '../service/markup'

export interface MarkupDraft {
  base: string
  text: string
  error?: string
}

function chartImports(profile: ChartProfile) {
  if (profile === 'all') return [['ChartMaterials', 'charts-runtime']]
  const entries = [['ClassicMaterials', 'charts-runtime/classic']]
  if (profile === 'network')
    entries.push(['NetworkMaterials', 'charts-runtime/network'])
  if (profile === 'maps') entries.push(['MapMaterials', 'charts-runtime/maps'])
  return entries
}

export const transformToMarkupSchemaCode = (
  tree: TreeNode,
  advanced: boolean,
  charts = false,
  chartProfile: ChartProfile = 'all',
  bundle?: Bundle,
  vue = false,
) => {
  const imports = [
    ['Materials', 'formivue-vue'],
    ...(bundle === 'standard'
      ? standardFamilies.map((family) => [
          family[0].toUpperCase() + family.slice(1) + 'Materials',
          'shadcn-advanced-runtime/' + family,
        ])
      : advanced
        ? [
            ['AdvancedMaterials', 'shadcn-advanced-runtime'],
            ['RichTextMaterials', 'rich-text-runtime'],
          ]
        : []),
    ...(charts ? chartImports(chartProfile) : []),
  ]
  const components =
    imports.length === 1
      ? 'Materials'
      : '{ ' + imports.map(([name]) => '...' + name).join(', ') + ' }'
  const root = tree.find((child) => {
    return child.componentName === 'Form' || child.componentName === 'Root'
  })
  const setup = `import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
${imports.map(([name, pkg]) => `import { ${pkg.startsWith('charts-runtime/') ? 'ChartMaterials as ' : pkg.startsWith('shadcn-advanced-runtime/') ? 'AdvancedMaterials as ' : ''}${name} } from '@formivue-design/${pkg}'`).join('\n')}

const {
  SchemaField,
  SchemaMarkupField,
  SchemaStringField,
  SchemaNumberField,
  SchemaBooleanField,
  SchemaDateField,
  SchemaDateTimeField,
  SchemaArrayField,
  SchemaObjectField,
  SchemaVoidField,
} = createSchemaField({ components: ${components} })

const FormLayout = Materials.FormLayout`
  if (vue) {
    const layout = JSON.stringify(root.props, null, 2).replaceAll(
      '<',
      '\\u003c',
    )
    return `<template>
  <FormProvider :form="form">
    ${printLayout(root, true)}
  </FormProvider>
</template>

<script setup>
${setup}
const form = createForm()
${layoutAssignment}${layout}
</script>
`
  }
  return `import { defineComponent } from 'vue'
${setup}

export default defineComponent({
  setup() {
    const form = createForm()
    return () => (
      <FormProvider form={form}>
        ${printLayout(root)}
      </FormProvider>
    )
  },
})
`
}

export const MarkupSchemaWidget = defineComponent({
  name: 'MarkupSchemaWidget',
  props: {
    tree: { type: Object as PropType<TreeNode>, required: true },
    trusted: Boolean,
    vue: Boolean,
    draft: Object as PropType<MarkupDraft>,
    onDraft: {
      type: Function as PropType<(draft?: MarkupDraft) => void>,
      required: true,
    },
    onChange: {
      type: Function as PropType<(tree: ITreeNode) => void>,
      required: true,
    },
    advanced: Boolean,
    bundle: String as PropType<Bundle>,
    charts: Boolean,
    chartProfile: String as PropType<ChartProfile>,
  },
  setup(props) {
    useObserver()
    const generate = () =>
      transformToMarkupSchemaCode(
        props.tree,
        props.advanced,
        props.charts,
        props.chartProfile,
        props.bundle,
        props.vue,
      )
    function apply() {
      const draft = props.draft
      if (!draft || draft.base !== generate()) return
      try {
        const next = parseMarkup(
          draft.text,
          draft.base,
          props.tree,
          props.trusted,
        )
        props.onChange(next)
        props.onDraft()
      } catch (error) {
        props.onDraft({ ...draft, error: (error as Error).message })
      }
    }
    return () => {
      const base = generate()
      const filename = props.vue ? 'Form.vue' : 'Form.tsx'
      function download() {
        const url = URL.createObjectURL(
          new Blob([base], { type: 'text/plain;charset=utf-8' }),
        )
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 0)
      }
      const draft = props.draft
      const conflict = draft && draft.base !== base
      const error = conflict
        ? message([
            'Canvas changed. Copy your edits before reloading.',
            'Le canevas a changé. Copiez vos modifications avant de recharger.',
            'El lienzo cambió. Copie los cambios antes de recargar.',
          ])
        : draft?.error
      return h('section', { class: 'business-json vue-source' }, [
        h('div', [
          h(
            'span',
            { role: error ? 'alert' : 'status' },
            error ||
              (draft
                ? message([
                    'Draft · Apply to sync',
                    'Brouillon · Appliquez pour synchroniser',
                    'Borrador · Aplique para sincronizar',
                  ])
                : message([
                    'Synced with canvas',
                    'Synchronisé avec le canevas',
                    'Sincronizado con el lienzo',
                  ])),
          ),
          !draft &&
            h(
              'button',
              { type: 'button', onClick: download },
              message(['Download', 'Télécharger', 'Descargar']) +
                ' ' +
                filename,
            ),
          draft &&
            h(
              'button',
              { type: 'button', onClick: () => props.onDraft() },
              message([
                'Discard draft',
                'Abandonner le brouillon',
                'Descartar borrador',
              ]),
            ),
          h(
            'button',
            { type: 'button', disabled: !draft || conflict, onClick: apply },
            props.vue
              ? message(['Apply .vue', 'Appliquer le .vue', 'Aplicar .vue'])
              : message(['Apply TSX', 'Appliquer le TSX', 'Aplicar TSX']),
          ),
        ]),
        h('section', { class: 'vue-source-editor' }, [
          h(MonacoInput as any, {
            rawDraft: true,
            options: {
              ariaLabel: filename,
              minimap: { enabled: false },
              wordWrap: 'on',
              automaticLayout: true,
            },
            value: draft?.text ?? base,
            onChange: (text: string) =>
              props.onDraft(
                text === base ? undefined : { base: draft?.base ?? base, text },
              ),
            language: props.vue ? 'html' : 'typescript',
          }),
        ]),
      ])
    }
  },
})
