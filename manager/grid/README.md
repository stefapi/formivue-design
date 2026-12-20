# @formivue/grid

Calculate responsive rows and columns from a container and its children. The grid observes DOM changes and recalculates the layout as fields appear or disappear.

## Installation

```sh
npm install @formivue/grid
```

## Dependencies

- **Installed by npm** — `@formivue/reactive`.

## Usage

Create a `Grid` after its container mounts. Set column limits and gaps
with `minColumns`, `maxColumns`, `columnGap` and `rowGap`. The grid
observes size and child-list changes. Call the cleanup function returned
by `connect` when the container unmounts.

Children with CSS `position: absolute` or `fixed` are excluded from grid
measurement. Floating controls can share the grid container with its cells.

## Example

Add a container with `id="grid"` to the page and run this code after it mounts. The grid observes its available width.

```ts
import { Grid } from '@formivue/grid'

const grid = new Grid<HTMLDivElement>({
  maxColumns: 4,
  minColumns: 2,
  columnGap: 8,
})
const el = document.querySelector<HTMLDivElement>('#grid')
if (!el) throw new Error('Missing grid container')
const disconnect = grid.connect(el)
// When the view is removed, call disconnect().
```

`FormGrid` in the
[`standard renderer`](https://github.com/stefapi/formivue-design/blob/main/design/formivue-runtime/README.md) binds the grid
to its Vue container. Call the function returned by `connect` when the
container is removed.

## Package links

[npm](https://www.npmjs.com/package/@formivue/grid) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/grid) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
