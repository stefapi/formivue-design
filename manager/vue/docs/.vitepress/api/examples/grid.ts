// Connect a mounted Vue element and release the size observer on unmount. The callback receives the updated grid. `minWidth` and `columnGap` are pixel sizes. `connect(element)` returns a cleanup function for that element.
// Connectez un élément Vue monté et libérez l’observateur de taille au démontage. Le rappel reçoit la grille mise à jour. `minWidth` et `columnGap` sont exprimés en pixels. `connect(element)` renvoie une fonction de déconnexion pour cet élément.
import { onMounted, onUnmounted, type Ref } from 'vue'
import { Grid } from '@formivue/grid'
export function useColumns(container: Ref<HTMLElement | null>) {
  const grid = new Grid<HTMLElement>({
    minWidth: 200,
    columnGap: 12,
    onDigest: (g) => console.log(g.width),
  })
  let disconnect: (() => void) | undefined
  onMounted(() => {
    if (container.value) disconnect = grid.connect(container.value)
  })
  onUnmounted(() => disconnect?.())
  return grid
}
