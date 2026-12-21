# Le moteur réactif de `@formivue/reactive`

`@formivue/core` utilise ce module autonome pour suivre les champs, les brouillons et les événements. Il fonctionne aussi dans Node et les workers.

## Suivre une valeur dérivée

```ts
import { observable, autorun, reaction, batch } from '@formivue/reactive'

const line = observable({ price: 10, quantity: 2 })
const stopDisplay = autorun(() => console.log(line.price * line.quantity))
const stopHistory = reaction(
  () => line.price * line.quantity,
  (total, previous) => console.log({ previous, total }),
)

batch(() => {
  line.price = 12
  line.quantity = 3
})
stopDisplay()
stopHistory()
```

`autorun` lit le prix et la quantité dès son installation, donc affiche 20. Le lot produit ensuite 36 en une seule mise à jour. `reaction` établit sa référence au premier passage puis transmet `{ previous: 20, total: 36 }` au second. Si des modifications se compensent et conservent le même total, la réaction ignore ce résultat identique.

Pour recevoir les mutations elles-mêmes, utilisez `observe` sur l’objet. Pour exclure une lecture de diagnostic du suivi, placez-la dans `untracked`. Rassemblez les écritures synchrones dans `batch` après réception des données distantes. [Comparer les abonnements](./api/reactive.md) et [choisir entre Vue et Formivue](./reactive-vs-vue.md).

## Intégration avec `@formivue/reactive-vue`

Le module expose `observer(component)` et `useObserver(options?)`.

```ts
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { observer } from '@formivue/reactive-vue'

const form = createForm({ initialValues: { city: 'Paris' } })

// suit les lectures des modèles Formivue pendant le rendu
// et relance le rendu quand ces valeurs changent
const FormStatePanel = observer(
  defineComponent({
    setup: () => () => h('pre', JSON.stringify(form.values)),
  }),
)
```

Dans `setup()`, `useObserver()` associe un `Tracker` à `$forceUpdate` et le libère dans `onBeforeUnmount`. Un ordonnanceur facultatif `scheduler: (updater) => void` contrôle la mise à jour.
