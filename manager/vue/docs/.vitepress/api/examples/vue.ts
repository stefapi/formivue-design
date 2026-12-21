// Mount a form and its child in the same provider. A slot can read the form instance created by the engine. `FormProvider` takes the engine instance in `form`. Its descendants can use `useForm()` in setup. Mount the exported Summary component once per form instance.
// Montez le formulaire et son enfant dans le même fournisseur. Le slot peut lire l’instance créée par le moteur. `FormProvider` reçoit l’instance du moteur via `form`. Ses descendants peuvent appeler `useForm()` dans setup. Montez le composant Summary pour une seule instance de formulaire.
import { h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, FormConsumer } from '@formivue/vue'
const form = createForm({ initialValues: { city: 'Lyon' } })
export const Summary = () =>
  h(
    FormProvider,
    { form },
    {
      default: () =>
        h(FormConsumer, null, { default: () => h('p', form.values.city) }),
    },
  )
