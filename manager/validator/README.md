# @formivue/validator

Validate values with built-in rules, custom functions or Zod schemas. The result groups messages by severity and supports localized feedback.

## Installation

```sh
npm install @formivue/validator zod@^4
```

## Dependencies

- **Required peer** — `zod@^3 || ^4`.
- **Installed by npm** — `@formivue/shared`.

If your application already uses Zod 3, keep that version. The installation command uses Zod 4 for new projects.

## Usage

- **`registerValidateFormats`** / **`registerValidateRules`** /
  **`registerValidateLocale`** — global extensions (`url`/`email`… formats,
  rules, localized messages; `setValidateLanguage('fr'|'en'…)`).
- **`parseValidatorDescriptions`** — normalizes a format name such as `"email"`, a function or a rule object such as `{ required: true, maxLength: 10 }` into a list of rule descriptions.
- **`validate(value, validator)`** returns message arrays grouped by
  `error`, `warning` and `success`. The field engine consumes this result.

## Example

Check a six-character value against a five-character limit. The `error` array contains the validation message.

```ts
import { validate, parseValidatorDescriptions } from '@formivue/validator'

const rules = parseValidatorDescriptions({ required: true, maxLength: 5 })
const { error } = await validate('longer', rules)
```

## Zod integration

The adapter accepts Zod 3, Zod 4 and Zod Mini via their synchronous `safeParse` method. For new applications, use the current Zod 4 release.

```ts
import { z } from 'zod'
import { zodValidator } from '@formivue/validator/zod'

const validateEmail = zodValidator(z.string().email())
const result = await validateEmail('person@example.org') // null on success
```

Reference for the built-in rules: [`rules.ts`/`locale.ts`/`formats.ts`](https://github.com/stefapi/formivue-design/tree/main/manager/validator/src).

## Package links

[npm](https://www.npmjs.com/package/@formivue/validator) · [Source](https://github.com/stefapi/formivue-design/tree/main/manager/validator) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
