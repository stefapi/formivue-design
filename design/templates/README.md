# @formivue-design/templates

Start a form with a leave request, expense report or quality audit. Each project includes fictional field values, a declarative rule and two replayable scenarios.

## Installation

```sh
npm install @formivue-design/templates
```

## Dependencies

- **Installed by npm** — `@formivue/rules`, `@formivue/rules-inspector`.

## Quick start

The factory returns JSON-serializable objects. Select a locale when you create the project.

```ts
import { projectTemplates } from '@formivue-design/templates'

const templates = projectTemplates()
const leave = templates.find((item) => item.id === 'leave')!
console.log(leave.schema.properties.days.default) // 3
console.log(leave.ruleScenarios.length) // 2

// Each call builds fresh objects, so editing one copy leaves the catalog intact.
const french = projectTemplates((labels) => labels[1])
```

## Integration

The version 1 catalog uses stable IDs (`leave`, `expenses` and `audit`). The catalog contains no
network calls or executable form reactions. Use `transformToTreeNode({ schema })` from `@formivue-design/formivue-transformer`
to create a canvas and attach `rules` and `ruleScenarios` to the project.
The host owns storage and must decide when to create or reopen a project.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/templates) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/templates) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
