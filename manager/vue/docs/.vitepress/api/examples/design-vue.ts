// Inside a Designer workspace, read the current tree during setup and export it only on click. `useTree(workspaceId?)` returns the workspace’s root TreeNode. Pass an explicit identifier to export a particular workspace.
// Dans un espace Designer, récupérez l’arbre courant dans setup et exportez-le au clic. `useTree(workspaceId?)` renvoie le TreeNode racine de l’espace. Passez un identifiant explicite pour exporter un espace précis.
import { defineComponent, h } from 'vue'
import { useTree } from '@formivue-design/vue'
import { transformToSchema } from '@formivue-design/formivue-transformer'
export const ExportButton = defineComponent({
  setup() {
    const tree = useTree()
    return () =>
      h(
        'button',
        { onClick: () => console.log(transformToSchema(tree)) },
        'JSON',
      )
  },
})
