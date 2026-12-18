import { h } from 'vue'
import { ImagesIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/media'
import { createMaterial } from './shared'
import { MediaUpload as schema } from '../schemas/MediaUpload'
import { MediaUpload as locales } from '../locales/MediaUpload'

export const MediaUpload = createMaterial({
  name: 'MediaUpload',
  icon: ImagesIcon,
  type: 'array',
  component: (_, { attrs }) =>
    h(AdvancedMaterials.MediaUpload, { ...attrs, canvasPreview: true }),
  schema,
  locales,
  props: {
    multiple: true,
    gallery: true,
    reorderable: true,
    crop: true,
    method: 'POST',
    withCredentials: false,
    name: 'file',
  },
})
