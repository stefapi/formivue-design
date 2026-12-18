import type {
  AddressProvider,
  AddressSuggestion,
} from '@formivue-design/shadcn-advanced-runtime'
import { normalizeOptionLabel } from '@formivue-design/vue-ui'

// Illustrative offline fixtures, not a postal directory.
const addresses: AddressSuggestion[] = [
  {
    street: '12 rue des Lilas',
    postalCode: '75019',
    city: 'Paris',
    region: 'Île-de-France',
    country: 'France',
    latitude: 48.88,
    longitude: 2.39,
  },
  {
    street: '24 rue des Lilas',
    postalCode: '69003',
    city: 'Lyon',
    region: 'Auvergne-Rhône-Alpes',
    country: 'France',
    latitude: 45.76,
    longitude: 4.85,
  },
  {
    street: '8 avenue des Écoles',
    postalCode: '06000',
    city: 'Nice',
    region: 'Provence-Alpes-Côte d’Azur',
    country: 'France',
    latitude: 43.7,
    longitude: 7.27,
  },
]
export const demoAddresses: AddressProvider = async ({ query }) => {
  const needle = normalizeOptionLabel(query.trim())
  return addresses.filter((address) =>
    normalizeOptionLabel(
      [address.street, address.postalCode, address.city, address.country].join(
        ' ',
      ),
    ).includes(needle),
  )
}
