import { h } from 'vue'
import { TextQuoteIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/rich-text'
import { createMaterial } from './shared'
import { RichText as schema } from '../schemas/RichText'
import { RichText as locales } from '../locales/RichText'

export const RichText = createMaterial({
  name: 'RichText',
  icon: TextQuoteIcon,
  type: 'string',
  component: (_, { attrs }) =>
    h(AdvancedMaterials.RichText, { ...attrs, canvasPreview: true }),
  schema,
  locales,
  props: { toolbar: true, minHeight: 140, showCount: false },
})
