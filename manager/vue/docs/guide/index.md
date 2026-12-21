---
order: 0
---

# Introduction

[Choose packages](./packages.md) · [JSON files and fields](./documents.md)

`@formivue/core` manages form values, validation and field lifecycle.
`@formivue/vue` binds that state to Vue components.

## Two kinds of usage

- **Source-code users** — `Field` / `ArrayField` / `ObjectField` /
  `VoidField` components.
- **JSON-Schema users** — the `SchemaField` component, built on top of the
  former, for dynamic, schema-driven forms.

Both use `FormProvider` to distribute the form context. Schema-driven apps
can register their own components or use
[`@formivue-design/formivue-runtime`](./json-schema.md#render-a-designer-export).

## Start in the visual designer

From a [local checkout](./demos.md), run `pnpm start:playground`. Open the [travel request](http://127.0.0.1:3004/?demo=business&bundle=business) to follow one form from design to approval.

1. [Edit a field](./designer.md) and [compare the canvas with a JSON draft](./preview.md).
2. [Translate a choice](./document-languages.md) and [calculate a total](./reactions.md).
3. [Build a button sequence](./actions.md), then [test its connector and approval route](./business.md).

The packages below are for embedding a form in your Vue application.

## Installation

```bash
npm install @formivue/core @formivue/vue vue@^3.5.0
```

## Guides

### API reference

- [Core engine](./core.md) — `createForm`, Form/Field/ArrayField API, `Query`
- [Effects & lifecycle hooks](./effects.md) — every `onForm*` / `onField*` hook
- [Vue components & hooks](./vue-components.md) — `FormProvider`, `Field`,
  `SchemaField`, `connect`/`mapProps`, hooks
- [JSON Schema](./json-schema.md) — `x-reactions`, double-curly expressions, `Schema` API
- [Multilingual forms](./document-languages.md) — translate labels and switch languages in Vue
- [Validation](./validation.md) — rules, formats, locales, `zodValidator`
- [Reactivity](./reactive.md) — `@formivue/reactive` + the `reactive-vue` bridge
- [Utilities](./utilities.md) — `@formivue/shared`, `@formivue/path`, `@formivue/grid`
- [What's new in 3.1](./whats-new.md) — designer, actions and integrations
- [reactive vs Vue](./reactive-vs-vue.md) — which reactivity system when
- [Ecosystem bridges (zod, vee-validate, i18n)](./ecosystem-bridges.md)

## Playground

Run `pnpm demo:playground` from the repository root. The Vite playground
includes markup fields, validation bridges and a **Designer form** rendered
with the standard runtime registry.

## Explore Formivue 3.1

[Run the seven demos](./demos.md), [test a project template](./designer.md) or [choose a profile](./extensions.md).
