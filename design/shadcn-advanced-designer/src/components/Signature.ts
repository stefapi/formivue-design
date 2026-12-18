import { SignatureIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/signature'
import { createMaterial } from './shared'
import { Signature as schema } from '../schemas/Signature'
import { Signature as locales } from '../locales/Signature'

export const Signature = createMaterial({
  name: 'Signature',
  icon: SignatureIcon,
  type: 'string',
  component: AdvancedMaterials.Signature,
  schema,
  locales,
  props: {
    allowType: true,
    allowImport: true,
    allowExport: true,
    lockOnConfirm: true,
    inkColor: '#172554',
    strokeWidth: 3,
  },
})
