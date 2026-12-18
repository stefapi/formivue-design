import { HashIcon, GaugeIcon, QrCodeIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/display'
import { createMaterial } from './shared'
import * as schemas from '../schemas/indicators'
import * as locales from '../locales/indicators'
import { useTreeNode } from '@formivue-design/vue'
import { observer } from '@formivue/reactive-vue'
import { defineComponent, h, type Component } from 'vue'
import { fieldSources } from '../fieldChoices'

// Preview field defaults without copying them into the exported settings.
function canvas(component: Component, fixed: string) {
  return observer(
    defineComponent({
      inheritAttrs: false,
      setup(_, { attrs }) {
        const node = useTreeNode()
        return () => {
          if (!node || (!attrs.sourcePath && !attrs.goalPath))
            return h(component, attrs)
          const fields = fieldSources(node.root, '', true)
          const props = { ...attrs }
          for (const [key, target] of [
            ['sourcePath', fixed],
            ['goalPath', 'goal'],
          ]) {
            if (!attrs[key]) continue
            const source = fields.find((field) => field.value === attrs[key])
              ?.node.props
            const value = source?.default
            if (
              value == null ||
              source?.['x-hidden'] ||
              source?.['x-visible'] === false
            )
              continue
            if (target === 'content') props[target] = String(value)
            else if (
              typeof value === 'number' ||
              (typeof value === 'string' && value.trim())
            )
              props[target] = Number(value)
            else continue
            delete props[key]
          }
          return h(component, props)
        }
      },
    }),
  )
}

export const Statistic = createMaterial({
  name: 'Statistic',
  icon: HashIcon,
  component: canvas(AdvancedMaterials.Statistic, 'amount'),
  schema: schemas.Statistic,
  locales: locales.Statistic,
  props: { amount: 1234.5, precision: 2, useGrouping: true, format: 'decimal' },
})
export const Progress = createMaterial({
  name: 'Progress',
  icon: GaugeIcon,
  component: canvas(AdvancedMaterials.Progress, 'current'),
  schema: schemas.Progress,
  locales: locales.Progress,
  props: { current: 65, goal: 100, showPercent: true, showValues: true },
})
export const QRCode = createMaterial({
  name: 'QRCode',
  icon: QrCodeIcon,
  component: canvas(AdvancedMaterials.QRCode, 'content'),
  schema: schemas.QRCode,
  locales: locales.QRCode,
  props: { content: 'Formivue', level: 'M', size: 160 },
})
