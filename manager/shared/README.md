# @formivue/shared

Normalize values, merge configuration objects and work with field paths using the same helpers as the form engine.

## Installation

```sh
npm install @formivue/shared
```

## Dependencies

- **Installed by npm** — `@formivue/path`.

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

Merge two nested settings objects while keeping both keys.

```ts
import { merge } from '@formivue/shared'

merge({ a: { b: 1 } }, { a: { c: 2 } }) // { a: { b: 1, c: 2 } }
```

## Typed expressions

Import `@formivue/shared/expressions` directly. This entry has no runtime
imports. It accepts JSON data and never compiles JavaScript or interpolates
strings. The application supplies a type catalog and a value reader.

```ts
import {
  compileExpression,
  type Expression,
} from '@formivue/shared/expressions'

const required: Expression = {
  kind: 'binary',
  op: 'gte',
  left: { kind: 'ref', scope: 'field', path: 'amount' },
  right: { kind: 'literal', value: 500 },
}
const program = compileExpression(required, {
  expectedType: 'boolean',
  typeOf: ({ scope, path }) =>
    scope === 'field' && path === 'amount' ? 'number' : undefined,
})
program.type // 'boolean'
program.references // [{ kind: 'ref', scope: 'field', path: 'amount' }]
program.evaluate(() => 720) // true
program.evaluate(() => 320) // false
```

`parseExpression(input)` returns a detached native tree after validating
the structure, references and size limits. Use it to display an editable
draft. `compileExpression` also checks operand types, including both branches
of a conditional. Its optional `expectedType` checks the target property type
during compilation and evaluation. Use `unknown` to allow any scalar result.

| Node           | Parameters and behavior                                                                                                                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `literal`      | `value` is a string, finite number, boolean or null.                                                                                                                                                                         |
| `ref`          | `scope` is field, row, self, dependency, context or steps. `path` is a dotted key. An empty row path denotes the current row.                                                                                                |
| `binary`       | `left`, `right` and `op`. Arithmetic uses add, subtract, multiply and divide. Comparisons use eq, neq, gt, gte, lt, lte and contains. Equality is strict. Ordered comparisons require numbers and contains requires strings. |
| `not`, `empty` | `value` is an expression. Negation requires a boolean. Empty recognizes a missing reference, null, the empty string and empty arrays.                                                                                        |
| `all`, `any`   | `items` is a nonempty array of boolean expressions. Evaluation stops at the first decisive result.                                                                                                                           |
| `if`           | `condition` must produce a boolean. Only the selected `then` or `else` expression runs. Both branches are required.                                                                                                          |

Use `aggregate` with `op` set to `sum`, `average`, `min`, `max` or `count`.
Its `source` is a field or row reference containing a column path such as
`orders.*.lines.*.amount`. The reader returns a flat array of cell values.
The catalog describes the type of one cell. Each cell consumes one step.
Count includes blank cells. Other operations use only finite numbers.
An empty sum is zero. Average and extrema without numeric values raise
`missing`, so a reaction can skip the write or guard it with a condition.

A `round` node wraps a numeric `value` with `decimals` from 0 to 15 and
`mode` set to `halfUp`, `halfEven`, `floor`, `ceil` or `trunc`. Arithmetic
inside this boundary keeps exact fractions until rounding, with an 8192-bit
limit on intermediate products. The default `stage` is `final`. For a direct
aggregate other than count, `row` rounds individual cells first and rounds
the result to the same precision. Two values of 1.005 sum to 2.01 with
final rounding or 2.02 with row rounding at two decimals in half-up mode.

The compiler checks every branch and collects unique references in traversal
order. A missing catalog entry rejects a reference. Omit the catalog or return
`unknown` to defer typing to evaluation. Branches with different result types
infer `unknown`. Each evaluation starts with a fresh budget. Authorize reads in
the host and keep credentials outside the exposed scopes. Readers receive the
scope and path separately, e.g. `steps` and `booking.value`.

`ExpressionError.code` and `.path` identify failures without embedding input
values. Decode errors point into the submitted node, type and evaluation errors
into the normalized expression. The root path is the empty string. Limits are
depth 32 from root depth zero, 10,000 input nodes, 1,024 characters per path
and 10,000 evaluation steps. Use `maxSteps` to lower the evaluation limit.
Missing values, invalid operands, division by zero and non-finite arithmetic
fail in native mode. A reader exception propagates to the caller.

### Adapters for existing documents

Pass an individual scalar expression from a validated document. The original
document validators and domain engines remain responsible for their formats.

| Entry                        | Supported subset                                                                                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `compileRuleFormula`         | Non-rounded arithmetic with numeric constants and concrete fields. Invalid arithmetic yields null. Formula nesting is limited to 16 operations per path.                                                           |
| `compileRuleCondition`       | Built-in scalar comparisons, empty, always, all, any and not. A failed expected formula makes the comparison false.                                                                                                |
| `compileConnectorExpression` | Literals, fields, row references, arithmetic and scalar if/else. Maps ne to neq and separates the $context and $steps prefixes. An absent direct comparison operand becomes null. Reads are cached per evaluation. |

The adapters reject features that need their original execution environment,
including row wildcards, footer values, aggregates, decimal rounding, custom
operators, object and list templates or conditional omission. They do not
rewrite archives or change the execution policy for historical reactions.

## Package links

[npm](https://www.npmjs.com/package/@formivue/shared) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/shared) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
