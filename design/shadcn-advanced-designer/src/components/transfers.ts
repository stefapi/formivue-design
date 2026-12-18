import { NetworkIcon, Table2Icon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/selection'
import { createMaterial } from './shared'
import * as schemas from '../schemas/transfers'
import * as locales from '../locales/transfers'

export const TreeTransfer = createMaterial({
  name: 'TreeTransfer',
  icon: NetworkIcon,
  type: 'array',
  component: AdvancedMaterials.TreeTransfer,
  schema: schemas.TreeTransfer,
  locales: locales.TreeTransfer,
  props: { searchable: true },
  fieldProps: {
    enum: [
      {
        label: 'France',
        value: 'fr',
        children: [
          {
            label: 'Île-de-France',
            value: 'idf',
            children: [
              { label: 'Paris', value: 'paris' },
              { label: 'Évry', value: 'evry' },
            ],
          },
          { label: 'Lyon', value: 'lyon' },
        ],
      },
      {
        label: 'Belgique',
        value: 'be',
        children: [{ label: 'Bruxelles', value: 'bruxelles' }],
      },
    ],
  },
})
export const TableTransfer = createMaterial({
  name: 'TableTransfer',
  icon: Table2Icon,
  type: 'array',
  component: AdvancedMaterials.TableTransfer,
  schema: schemas.TableTransfer,
  locales: locales.TableTransfer,
  props: {
    searchable: true,
    pageSize: 10,
    columns: [
      { key: 'label', title: 'Contact' },
      { key: 'service', title: 'Service' },
    ],
  },
  fieldProps: {
    enum: [
      { value: 'martin', label: 'Martin', service: 'Marketing' },
      { value: 'dupont', label: 'Dupont', service: 'Support' },
      { value: 'bernard', label: 'Bernard', service: 'Direction' },
    ],
  },
})
