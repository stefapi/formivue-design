# Effects & lifecycle hooks

Register effects in `createForm({ effects })` or with `form.addEffects(id, effects)`. Subscribe to the entire form or select fields by path pattern.

## Form hooks

Signature: `(callback: (form: Form) => void) => void`

`onFormInit`, `onFormMount`, `onFormUnmount`, `onFormValuesChange`,
`onFormInitialValuesChange`, `onFormInputChange`, `onFormSubmit`,
`onFormSubmitStart`, `onFormSubmitEnd`, `onFormSubmitSuccess`,
`onFormSubmitFailed`, `onFormSubmitValidateStart`,
`onFormSubmitValidateSuccess`, `onFormSubmitValidateFailed`,
`onFormSubmitValidateEnd`, `onFormValidateStart`, `onFormValidateSuccess`,
`onFormValidateFailed`, `onFormValidateEnd`, `onFormReset`,
`onFormGraphChange`, `onFormLoading`, `onFormReact`.

```ts
import {
  createForm,
  onFormSubmitSuccess,
  onFormSubmitFailed,
} from '@formivue/core'

const form = createForm({
  effects() {
    onFormSubmitSuccess(() => console.log('✓'))
    onFormSubmitFailed((form) => console.log(form.errors))
  },
})
```

`onFormReact(callback)` registers a permanent `autorun` on the form — the
callback is re-executed whenever any observable state it reads changes.

## Field hooks

Signature: `(pattern: FormPathPattern, callback: (field, form) => void) => void`.
Patterns match both `field.address` and `field.path` (`'users.*.email'`,
`'*(bail)'` alias groups…).

`onFieldMount`, `onFieldUnmount`, `onFieldValueChange`,
`onFieldInitialValueChange`, `onFieldInputValueChange`,
`onFieldValidateStart`, `onFieldValidateEnd`, `onFieldValidating`,
`onFieldValidateFailed`, `onFieldValidateSuccess`, `onFieldSubmit` (+ the
7 other `onFieldSubmit*` variants), `onFieldReset`, `onFieldLoading`.

```ts
import { onFieldInputValueChange, onFieldReact } from '@formivue/core'

createForm({
  effects() {
    // log every keystroke, everywhere
    onFieldInputValueChange('*', (field) => log(field.address, field.value))

    // log-to-effet on demand
    onFieldReact('depot', (field) => {
      field.description = `Legal cap: ${cap(field)}`
    })
  },
})
```

Special forms:

- `onFieldInit(pattern, callback)` — runs immediately for fields that
  already exist, otherwise subscribes.
- `onFieldReact(pattern, callback)` — `autorun` scoped to the field,
  disposed with it.
- `onFieldChange(pattern, callback)` or
  `onFieldChange(pattern, watches: (keyof IFieldState)[], callback)` —
  `reaction` on the watched state keys (`['value']` by default).

## Custom lifecycles

Register hooks during the synchronous execution of `effects`. Start remote work from the registered callback. After an `await`, a hook no longer has the registration context.

```ts
import { createForm, createEffectHook } from '@formivue/core'

const onSaved = createEffectHook(
  'order.saved',
  (id: string) => (listener: (id: string) => void) => listener(id),
)
const order = createForm({
  effects() {
    onSaved((id) => console.log(id))
  },
})
order.notify('order.saved', 'ORD-42')
```

The first callback receives the payload sent through `notify`. It returns a function that receives the arguments supplied to `onSaved` at registration. Here the listener prints `ORD-42`. Use a domain-specific event name to keep this event distinct from the built-in `LifeCycleTypes` notifications.

### Avoid duplicate subscriptions

`form.addEffects('customer', register)` keeps the first group registered for that identifier. When the customer changes, call `form.removeEffects('customer')` before attaching new callbacks. For raw event logging, keep the number returned by `form.subscribe` and pass it to `form.unsubscribe`. [Full lifecycle example](./api/core.md).

## Choose between an effect, a reaction and an action

Use an effect for host code tied to a form or field lifecycle. To let a designer configure field behavior and save it in JSON, use a [declarative reaction](./reactions.md). For an explicit click, compose [button actions](./actions.md). Avoid writing the same property from multiple handlers. The reaction simulator can flag competing declarative writes, but it cannot inspect arbitrary application callbacks.
