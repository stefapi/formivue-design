// Locate a field by its stable identifier, change its label and save a new canvas tree.
// Retrouver un champ grâce à son identifiant stable, changer son libellé et enregistrer le nouvel arbre du canevas.
import { TreeNode } from '@formivue-design/core'
const root = new TreeNode({
  componentName: 'Form',
  children: [
    {
      componentName: 'Field',
      id: 'destination',
      props: { name: 'city', type: 'string' },
    },
    {
      componentName: 'Field',
      id: 'country',
      props: { name: 'country', type: 'string' },
    },
  ],
})
const city = root.findById('destination')
city.setProps({ title: 'Destination' })
console.log(city.getAfter(), city.getParents(), root.isMyChild(city))
root.eachChildren((child) => {
  console.log(child.props?.name)
})
const saved = root.serialize()
const copy = new TreeNode({ componentName: 'Form' })
copy.from(saved)
console.log(copy.findById('destination').props?.title)
