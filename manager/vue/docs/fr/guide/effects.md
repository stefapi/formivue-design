# Effets et cycle de vie

Enregistrez les effets dans `createForm({ effects })` ou via `form.addEffects(id, effects)`. Un effet peut suivre le formulaire entier ou des champs sélectionnés par chemin.

## Événements du formulaire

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

`onFormReact(callback)` installe un `autorun` qui réagit aux changements des valeurs observables lues par la fonction.

## Événements des champs

Signature — `(pattern: FormPathPattern, callback: (field, form) => void) => void`. Le motif correspond à `field.address` ou `field.path`.

`onFieldMount`, `onFieldUnmount`, `onFieldValueChange`,
`onFieldInitialValueChange`, `onFieldInputValueChange`,
`onFieldValidateStart`, `onFieldValidateEnd`, `onFieldValidating`,
`onFieldValidateFailed`, `onFieldValidateSuccess`, `onFieldSubmit` et les autres variantes `onFieldSubmit*`, `onFieldReset`, `onFieldLoading`.

```ts
import { onFieldInputValueChange, onFieldReact } from '@formivue/core'

createForm({
  effects() {
    // journaliser chaque frappe dans tous les champs
    onFieldInputValueChange('*', (field) => log(field.address, field.value))

    // journaliser à la demande
    onFieldReact('depot', (field) => {
      field.description = `Legal cap: ${cap(field)}`
    })
  },
})
```

### Abonnements spécialisés

- `onFieldInit(pattern, callback)` traite aussi les champs déjà présents.
- `onFieldReact(pattern, callback)` crée un `autorun` libéré avec le champ.
- `onFieldChange(pattern, watches, callback)` observe les clés indiquées. Sans `watches`, il suit `value`.

## Événements personnalisés

```ts
import { createEffectHook, createEffectContext } from '@formivue/core'

export const onFormSave = createEffectHook('onFormSave')
export const SaveContext = createEffectContext<SavePayload>()

// dans les effets
onFormSave(async (form) => {
  /* ... */
})

// ailleurs, appeler form.notify('onFormSave', payload)
```

`LifeCycleTypes` répertorie les événements intégrés comme `ON_FORM_SUBMIT_FAILED` et `ON_FIELD_INPUT_VALUE_CHANGE`.

## Choisir entre effet, réaction et action

Utilisez un effet pour exécuter du code de l’hôte pendant le cycle de vie du formulaire ou d’un champ. Pour configurer le comportement d’un champ dans le designer et le conserver en JSON, utilisez une [réaction déclarative](./reactions.md). Pour un clic explicite, composez des [actions de bouton](./actions.md). Évitez les écritures multiples sur une propriété. Le simulateur peut signaler les écritures déclaratives concurrentes, mais il ne peut pas analyser les fonctions de l’application.
