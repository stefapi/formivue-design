import { CalendarDaysIcon, RouteIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/navigation'
import { createMaterial } from './shared'
import * as schemas from '../schemas/guidance'
import * as locales from '../locales/guidance'
export const Calendar = createMaterial({
  name: 'Calendar',
  icon: CalendarDaysIcon,
  component: AdvancedMaterials.Calendar,
  schema: schemas.Calendar,
  locales: locales.Calendar,
  props: { events: [] },
})
export const Tour = createMaterial({
  name: 'Tour',
  icon: RouteIcon,
  component: AdvancedMaterials.Tour,
  schema: schemas.Tour,
  locales: locales.Tour,
  props: {
    steps: [{ title: 'Contact' }, { title: 'Confirmation' }],
  },
})
