# Utilitaires, chemins et grilles

## Préparer une modification sans toucher aux réponses

```ts
import { clone, FormPath, move } from '@formivue/shared'

const values = { users: [{ name: 'Lou' }, { name: 'Sam' }] }
const draft = clone(values)
move(draft.users, 1, 0)
FormPath.setIn(draft, 'users.0.name', 'Samira')
console.log(FormPath.getIn(draft, 'users.0.name')) // Samira
console.log(values.users[0].name) // Lou
```

`clone` copie aussi les objets imbriqués. Une copie avec `{ ...values }` partagerait le tableau et le changement de nom serait visible dans les réponses originales. [`move`](./api/shared.md) modifie le tableau reçu et le renvoie. Les indices commencent à zéro. Pour un tableau déjà lié à des champs, utilisez [`ArrayField.move`](./api/core.md) pour déplacer aussi les champs.

`FormPath` est le nom sous lequel `shared` réexporte [`Path`](./api/path.md). Utilisez un chemin précis pour écrire une valeur. Dans `form.query('users.*.name')`, le joker sélectionne les champs de toutes les lignes. Les accesseurs suivent les propriétés propres et ignorent les chemins contenant `__proto__`, `prototype` ou `constructor`.

## Mesurer une grille dans Vue

Appelez `useColumns` pendant `setup` avec la référence du conteneur. La grille mesure sa largeur au montage. Quand un panneau latéral s’ouvre, la largeur disponible peut changer même si la fenêtre conserve sa taille.

```ts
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
```

Dans `onDigest`, lisez `g.templateColumns` pour alimenter la propriété CSS `grid-template-columns`. Si la largeur vaut zéro, la chaîne est vide. Vérifiez que le conteneur est visible. Le démontage appelle la fonction renvoyée par [`Grid.connect`](./api/grid.md) pour arrêter l’observation.
