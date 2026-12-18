# @formivue/shared

Normalize values, merge configuration objects and work with field paths using the same helpers as the form engine.

## Installation

```sh
npm install @formivue/shared
```

## Usage

- **`merge`** — normalized deep merge (`deepmerge`, merge protocol for
  schemas and props); **`clone`** — deep clone without cycles.
- **Checkers** — `isPlainObj`, `isArr`, `isStr`, `isFn`, `isNum`,
  `isRegExp`…; **`toArr`** — array normalization; **`isValid`**/
  **`isEmpty`**.
- **`camelCase`/`pascalCase`/`lowerCase`/`upperCase`** (`case`),
  **`deprecate`**.
- **`FormPath`** and **`FormPathPattern`** — aliases for `Path`/`Pattern`
  ([`@formivue/path`](https://github.com/stefapi/formivue-design/tree/main/manager/path)); **`Subscribable`**/**`applyMiddleware`** — bus
  and middlewares used by [`@formivue/core`](https://github.com/stefapi/formivue-design/tree/main/manager/core) (and the form
  designer).

## Example

```ts
import { merge } from '@formivue/shared'

merge({ a: { b: 1 } }, { a: { c: 2 } }) // { a: { b: 1, c: 2 } }
```

## Package links

[Source](https://github.com/stefapi/formivue-design/tree/main/manager/shared) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
