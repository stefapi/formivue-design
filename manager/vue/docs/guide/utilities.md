# Utilities — `@formivue/shared`, `@formivue/path`, `@formivue/grid`

## Prepare an edit without changing the answers

```ts
import { clone, FormPath, move } from '@formivue/shared'

const values = { users: [{ name: 'Lou' }, { name: 'Sam' }] }
const draft = clone(values)
move(draft.users, 1, 0)
FormPath.setIn(draft, 'users.0.name', 'Samira')
console.log(FormPath.getIn(draft, 'users.0.name')) // Samira
console.log(values.users[0].name) // Lou
```

`clone` also copies nested objects. A spread copy with `{ ...values }` would share the array and the rename would affect the original answers. [`move`](./api/shared.md) mutates and returns its input array. Indices start at zero. For an array already bound to fields, use [`ArrayField.move`](./api/core.md) to move the fields as well.

`shared` re-exports [`Path`](./api/path.md) as `FormPath`. Write through a concrete path. In `form.query('users.*.name')`, the wildcard selects fields across rows. Accessors follow own properties and ignore paths containing `__proto__`, `prototype` or `constructor`.

## Measure a grid in Vue

Call `useColumns` during `setup` with the container ref. The grid measures its width on mount. Opening a side panel can change the available width even when the window stays the same size.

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

In `onDigest`, read `g.templateColumns` for the CSS property `grid-template-columns`. A zero width yields an empty string. Check that the container is visible. Unmounting calls the function returned by [`Grid.connect`](./api/grid.md) to stop observation.
