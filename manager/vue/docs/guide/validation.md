# Validation — `@formivue/validator`

A field validator accepts strings (rule+format), objects, functions or any
nested mix. Every rule is asynchronous under the hood; formivue composes rules
naturally (and stops early when `validateFirst` is set).

```ts
field.setValidator([
  { required: true, message: 'Required' },
  { maximum: 2000, message: 'Amount exceeds 2000' },
  async (value) => (value > 0 ? null : 'Must be positive'),
])
```

A custom validator may return `null` (no error), a `string` (message), a
`boolean` (`false` = default message), or a structured
`IValidateResult` (`{ type: 'error' | 'warning' | 'success', message }`).

## Interpret the result

```ts
import { validate } from '@formivue/validator'

const result = await validate('', [{ required: true }, { min: 2 }], {
  validateFirst: true,
})
console.log(result.error?.length) // 1
```

Rules are awaited in order. With `validateFirst`, the first message stops processing, including a warning. Put blocking checks before warnings when this option is enabled. A rule failure appears in `result.error`. At form level, `form.validate()` rejects the promise when fields are invalid. See [the validator contract](./api/validator.md).

## Test a validator in the designer

Select a field, open **Validation** and edit its rules. For a required text field, add a minimum length and try an empty value, a short string and a valid one in [Preview](./preview.md). Check the saved rule in `x-validator` after applying. An asterisk is a visual setting. Verify the actual error and submission behavior.

Use a [reaction](./reactions.md) for a conditional requirement such as the Madrid contact. Use a [button sequence](./actions.md) to validate before submitting. Configure validation messages separately from [translated field labels](./document-languages.md).

## Built-in rules

`format`, `required`, `max`, `min`, `exclusiveMaximum`,
`exclusiveMinimum`, `len`, `pattern`, `validator` (async), `whitespace`,
`enum`, `const`, `multipleOf`, `uniqueItems`, `maxProperties`,
`minProperties` — with aliases `maximum→max`, `minimum→min`,
`maxItems→max`, `minItems→min`, `maxLength→max`, `minLength→min`.

## Built-in formats

`url`, `email`, `ipv6`, `ipv4`, `number`, `integer`, `qq`, `phone`,
`idcard`, `money`, `zh`, `date`, `zip`.

## Locales & messages

Four built-in locales: **`en`, `en-US`, `fr`, `es`**.

```ts
import {
  setValidateLanguage,
  registerValidateLocale,
} from '@formivue/validator'

setValidateLanguage('fr')
// → « Ce champ est obligatoire », « Ce champ doit être une adresse e-mail valide »…

registerValidateLocale({ fr: { required: 'Valeur obligatoire' } })
```

Message templates support `&#123;&#123; var &#125;&#125;` interpolation (`&#123;&#123;len&#125;&#125;`, `&#123;&#123;max&#125;&#125;`…);
the template engine itself is replaceable via
`registerValidateMessageTemplateEngine`.

## Custom registry

```ts
import {
  registerValidateRules,
  registerValidateFormats,
  getValidateRules,
  getValidateFormats,
  getLocaleByPath,
} from '@formivue/validator'

registerValidateRules({
  async positive(value, rule) {
    return value > 0 ? null : ((rule as any).message ?? 'Must be positive')
  },
})
registerValidateFormats({ internalCode: /^[0-9]{9}$/ })
```

`validate(value, validator, options)` is the raw entry point (returns
`{ error, success, warning }`); `parseValidator*` helpers describe any
validator source into normalized rule objects.

## zod bridge — `zodValidator`

Use `@formivue/validator/zod` to adapt a Zod field rule.

```ts
import { z } from 'zod'
import { createForm } from '@formivue/core'
import { zodValidator } from '@formivue/validator/zod'

export const bailSchema = z.object({
  rent: z.number().positive('Rent must be positive'),
  charges: z.number().min(0, 'Charges must be positive'),
})

// formivue side — one sub-schema per field, no rewrite:
const form = createForm()
const field = form.createField({
  name: 'rent',
  validator: zodValidator(bailSchema.shape.rent),
})
```

The adapter calls synchronous `safeParse` and returns a promise with `null` on success or the first issue and its original message. Zod Mini works with the same adapter. For remote checks, write a custom async validator.

Runnable proof: `examples/vite-usage/src/zod-bridge.spec.ts` and
`m3-vee-validate-bridge.spec.ts`.

## Conventions to know

- `form.validate()` / `form.submit()` **reject with `form.errors`** when the
  form is invalid — wrap with `try/catch`.
- `field.selfErrors` is the string-message array; `field.errors` is the raw
  feedback objects form.
