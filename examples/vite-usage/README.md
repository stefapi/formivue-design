# @formivue/example-vite-usage

The **Vite demos of the form manager** `@formivue/*` show direct usage of the
[`@formivue/vue`](../../manager/vue) bindings, **without** a designer.

- **`FormDemo.vue`** — full demo (SFC, Tailwind 4): forms driven by a JSON
  schema, responsive layout and Zod Mini field validation.
- **[Designer form](./src/DesignerSchemaDemo.vue).** Renders a combined
  schema export with [`formivue-runtime`](../../design/formivue-runtime/README.md)
  and its Tailwind stylesheet.
- **Ecosystem bridges** — `zod-bridge.spec.ts` (validation via
  [`zod`](https://github.com/colinhacks/zod): `useFormValues`),
  `m3-vee-validate-bridge.spec.ts`
  ([`vee-validate`](https://github.com/logaretm/vee-validate) ⇄ formivue bridge).
- **`playground.spec.ts`** — the playground's **axe-core** a11y suite
  ("zero violations" gate, see the fork's `pnpm test`).

## Designer form examples

Choose **Layouts and lists** for the original schema, or switch to a leave
request, expense report or quality audit from the [template catalog](../../design/templates/README.md).
Each sample has its own form state for the lifetime of the page. Select the
expense report and change the amount from 99 to 100 to make the justification
required. Try validating with an empty reason, then complete it and choose
**Submit locally**. Compare the submitted JSON with the live values while
editing. The snapshot stays in this tab, separately for each example.
Reset restores form defaults. **Show code** includes the selected schema
and the `x-actions` sequence that submits and displays a notification.

## Getting started

```bash
pnpm install --frozen-lockfile
pnpm demo:playground                                        # Vite dev — http://127.0.0.1:5174
pnpm --filter @formivue/example-vite-usage test             # vitest (bridges + a11y)
pnpm --filter @formivue/example-vite-usage run typecheck    # vue-tsc --noEmit
```

The complete designer (design/) has its own applications:
[`examples/basic`](../basic), [`sandbox`](../sandbox),
[`multi-workspace`](../multi-workspace),
[`sandbox-multi-workspace`](../sandbox-multi-workspace) and the
[`designer-playground`](../designer-playground/README.md).
Docs: [`manager/vue/docs`](../../manager/vue/docs) (`pnpm demo:docs`).
Version, repository and license: see [`package-meta.json`](../../package-meta.json).
