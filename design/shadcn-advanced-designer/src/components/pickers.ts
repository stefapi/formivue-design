import { CalendarDaysIcon, PaletteIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/selection'
import { createMaterial } from './shared'
import * as schemas from '../schemas/pickers'
import * as locales from '../locales/pickers'

export const MultiDatePicker = createMaterial({
  name: 'MultiDatePicker',
  icon: CalendarDaysIcon,
  type: 'array',
  component: AdvancedMaterials.MultiDatePicker,
  schema: schemas.MultiDatePicker,
  locales: locales.MultiDatePicker,
  fieldProps: { items: { type: 'string' } },
})
export const ColorPicker = createMaterial({
  name: 'ColorPicker',
  icon: PaletteIcon,
  type: 'string',
  component: AdvancedMaterials.ColorPicker,
  schema: schemas.ColorPicker,
  locales: locales.ColorPicker,
  props: {
    alpha: true,
    allowClear: true,
    presets: [
      '#DC2626',
      '#F97316',
      '#EAB308',
      '#16A34A',
      '#0284C7',
      '#4F46E5',
      '#9333EA',
      '#111827',
    ],
  },
})
