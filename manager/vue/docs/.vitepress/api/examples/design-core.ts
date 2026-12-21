// Serialize the active workspace before saving it. The transformer extracts layout and fields from the tree. `createDesigner(options)` returns an Engine. Call the example after mounting the workspace. Its result is a JSON string for the canvas only.
// Sérialisez l’espace actif avant de le sauvegarder. Le transformateur extrait la mise en page et les champs de l’arbre. `createDesigner(options)` renvoie un Engine. Appelez l’exemple après le montage de l’espace. Il produit une chaîne JSON pour le canevas seul.
import { createDesigner } from '@formivue-design/core'
import { transformToSchema } from '@formivue-design/formivue-transformer'
const engine = createDesigner()
export function saveCanvas() {
  return JSON.stringify(transformToSchema(engine.getCurrentTree()))
}
