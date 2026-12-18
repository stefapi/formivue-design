import { ListChecksIcon, HistoryIcon, CircleCheckIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/display'
import { defineComponent, h } from 'vue'
import { GlobalRegistry } from '@formivue-design/core'
import { observer } from '@formivue/reactive-vue'
import { createMaterial } from './shared'
import * as schemas from '../schemas/summary'
import * as locales from '../locales/summary'

// Show authoring hints only on the canvas. They are never submitted or exported.
function canvas(name: 'Descriptions' | 'Timeline', hints: string[]) {
  return observer(
    defineComponent({
      inheritAttrs: false,
      setup(_, { attrs }) {
        return () => {
          const language = GlobalRegistry.getDesignerLanguage().split('-')[0]
          const hint = hints[language === 'fr' ? 1 : language === 'es' ? 2 : 0]
          const empty =
            name === 'Descriptions'
              ? !(attrs.fields as string[])?.length
              : attrs.workflow
          return h(AdvancedMaterials[name], {
            ...attrs,
            ...(empty ? { emptyText: hint } : {}),
          })
        }
      },
    }),
  )
}

export const Descriptions = createMaterial({
  name: 'Descriptions',
  icon: ListChecksIcon,
  component: canvas('Descriptions', [
    'Select fields in the settings panel.',
    'Choisissez les champs à afficher dans les propriétés.',
    'Elige los campos en las propiedades.',
  ]),
  schema: schemas.Descriptions,
  locales: locales.Descriptions,
  props: { columns: 2, bordered: true, fields: [] },
})
export const Timeline = createMaterial({
  name: 'Timeline',
  icon: HistoryIcon,
  component: canvas('Timeline', [
    'Start the workflow in Preview to see its history.',
    'Démarrez le workflow en prévisualisation pour voir son historique.',
    'Inicia el flujo en la vista previa para ver su historial.',
  ]),
  schema: schemas.Timeline,
  locales: locales.Timeline,
  props: { workflow: true, title: 'Workflow' },
})
export const Result = createMaterial({
  name: 'Result',
  icon: CircleCheckIcon,
  component: AdvancedMaterials.Result,
  schema: schemas.Result,
  locales: locales.Result,
  props: { workflow: false, status: 'success', title: 'Confirmation' },
})
