// Use a standalone button in a Vue toolbar. The host supplies the save function through the click listener. The default slot supplies the label. `h` returns a Vue node. Use `type: 'primary'` to emphasize the action.
// Utilisez un bouton autonome dans une barre Vue. L’application fournit la fonction de sauvegarde via l’écouteur de clic. Le slot par défaut fournit le libellé. `h` renvoie un nœud Vue. Utilisez `type: 'primary'` pour mettre l’action en évidence.
import { h } from 'vue'
import { Button } from '@formivue-design/vue-ui'
export function saveButton(save: () => void) {
  return h(Button, { onClick: save }, { default: () => 'OK' })
}
