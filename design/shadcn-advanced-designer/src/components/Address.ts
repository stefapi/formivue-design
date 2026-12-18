import { h } from 'vue'
import { MapPinIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/location'
import { createMaterial } from './shared'
import { Address as schema } from '../schemas/Address'
import { Address as locales } from '../locales/Address'

export const Address = createMaterial({
  name: 'Address',
  icon: MapPinIcon,
  type: 'object',
  component: (_, { attrs }) =>
    h(AdvancedMaterials.Address, { ...attrs, canvasPreview: true }),
  schema,
  locales,
  props: {
    autocomplete: true,
    provider: 'default',
    minChars: 3,
    debounce: 250,
    maxResults: 6,
    showLine2: true,
    showRegion: true,
    showCoordinates: true,
    allowGeolocation: false,
  },
})
