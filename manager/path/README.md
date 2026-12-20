# @formivue/path

Read and update nested form values and match field addresses with path patterns. A single path can address an array item or a deeply nested object.

## Installation

```sh
npm install @formivue/path
```

## Dependencies

This package has no runtime or peer dependencies.

## Usage

- **`Path`** — parser/manipulator for paths like `a.b[0].c` (alias
  `a.b.0.c`):
  - `getIn(source)` / `setIn(source, value)` — read and **destructive set**
    (recreates the objects/arrays missing along the path);
  - `deleteIn` / `existIn` / `ensureIn`;
  - `concat` / `slice` / `push` / `pop` / `splice` / `parent()` /
    `includes`;
  - `match(pattern)` — does the path match a pattern (`a.*.c`, `*`,
    exclusions `**~a.b`…)?
- **Statics** — `Path.parse(pattern, base?)` (cache included),
  `Path.match(pattern)` (matcher factory), `Path.getIn`/`Path.setIn`…
- **`Pattern`** — the type accepted everywhere: a path, segments, a RegExp,
  `Path`, or a `Path.match()` matcher.

The data accessors traverse own properties, including in destructured paths.
They skip paths with the reserved segments `__proto__`, `constructor` and
`prototype`. The engine re-exports `Path` as `FormPath`.

## Example

Read and update the first item of a nested list. Keep the destination object if you want to inspect it after the write.

```ts
import { Path } from '@formivue/path'

const path = new Path('a.b[0].c')
path.getIn({ a: { b: [{ c: 42 }] } }) // 42
path.setIn({}, 42) // { a: { b: [{ c: 42 }] } } — destructive set
```

## Package links

[npm](https://www.npmjs.com/package/@formivue/path) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/path) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
