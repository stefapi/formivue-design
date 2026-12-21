// Copy a leaf node before inserting it again. Give the copy a fresh identifier and a distinct field name. `uid(len?)` returns a string for node identity. The field’s `name` sets its data path independently.
// Copiez un nœud feuille avant de le réinsérer. Donnez à la copie un nouvel identifiant et un nom de champ distinct. `uid(len?)` renvoie une chaîne qui identifie le nœud. Le `name` du champ détermine séparément son chemin de données.
import { uid, clone } from '@formivue-design/shared'
import type { ITreeNode } from '@formivue-design/core'
const city: ITreeNode = {
  componentName: 'Field',
  id: uid(),
  props: { name: 'city', type: 'string' },
}
const copy: ITreeNode = {
  ...city,
  id: uid(),
  props: { ...clone(city.props), name: 'arrival' },
}
console.log(copy)
