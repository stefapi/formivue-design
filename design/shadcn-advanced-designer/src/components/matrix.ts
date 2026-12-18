import { Grid3X3Icon, TablePropertiesIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/data'
import { createMaterial } from './shared'
import * as schemas from '../schemas/matrix'
import * as locales from '../locales/matrix'

export const Matrix = createMaterial({
  name: 'Matrix',
  icon: Grid3X3Icon,
  type: 'object',
  component: AdvancedMaterials.Matrix,
  schema: schemas.Matrix,
  locales: locales.Matrix,
  props: {
    rows: [
      { id: 'quality', label: 'Qualité' },
      { id: 'service', label: 'Service' },
    ],
    columns: [
      { id: 'low', label: '1' },
      { id: 'medium', label: '2' },
      { id: 'high', label: '3' },
    ],
    multiple: false,
  },
})
export const MatrixTable = createMaterial({
  name: 'MatrixTable',
  icon: TablePropertiesIcon,
  type: 'object',
  component: AdvancedMaterials.MatrixTable,
  schema: schemas.MatrixTable,
  locales: locales.MatrixTable,
  props: {
    rows: [
      { id: 'a', label: 'Article A' },
      { id: 'b', label: 'Article B' },
    ],
    columns: [
      { id: 'name', label: 'Nom', type: 'text' },
      { id: 'quantity', label: 'Quantité', type: 'number', min: 0 },
      { id: 'date', label: 'Date', type: 'date' },
    ],
    allowPaste: true,
    allowImport: true,
  },
})
