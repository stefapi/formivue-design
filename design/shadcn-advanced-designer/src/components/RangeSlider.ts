import { SlidersHorizontalIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/inputs'
import { createMaterial } from './shared'
import * as schemas from '../schemas/RangeSlider'
import * as locales from '../locales/RangeSlider'

export const RangeSlider = createMaterial({
  name: 'RangeSlider',
  icon: SlidersHorizontalIcon,
  type: 'array',
  component: AdvancedMaterials.RangeSlider,
  schema: schemas.RangeSlider,
  locales: locales.RangeSlider,
  fieldProps: { items: { type: 'number' } },
  props: {
    min: 0,
    max: 100,
    step: 1,
    handles: 2,
    minDistance: 0,
    marks: [0, 25, 50, 75, 100],
    vertical: false,
    showValue: true,
    showTooltip: true,
  },
})
