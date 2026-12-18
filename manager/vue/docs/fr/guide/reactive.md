# Le moteur réactif de `@formivue/reactive`

`@formivue/core` utilise ce module autonome pour suivre les champs, les brouillons et les événements. Il fonctionne aussi dans Node et les workers.

```ts
import {
  observable, batch, action, untracked,
  autorun, reaction, observe, define, model,
} from '@formivue/reactive'

const state = observable({ count: 0 })

// annotations
observable.box(value) / observable.ref(value)
observable.deep(target)   / observable.shallow(target)
observable.computed(() => ...)

autorun(() => console.log(state.count))   // collecte les dépendances et réagit aux changements
reaction(() => state.count, (v, old) => {}) // réagir au changement
batch(() => { state.count = 1; state.count = 2 })  // une seule notification synchrone
observe(target, (operation) => {})
define(target, { count: observable.deep })   // annotations typées
model(target)                                 // observable profond et observable.model
untracked(() => ...)                          // sans collecte de dépendances
action(fn) / action.bound                     // variantes de regroupement, batch.bound et batch.scope
```

Utilitaires disponibles — `isObservable`, `isAnnotation`, `isSupportObservable`, `markRaw`, `markObservable`, `raw`, `toJS`, `contains` et `hasCollected`. `Tracker` permet un suivi manuel avec `track()` et `dispose()`.

Consultez [Réactivité de Formivue et de Vue](./reactive-vs-vue.md) pour choisir le bon système.

## Intégration avec `@formivue/reactive-vue`

Le module expose `observer(component)` et `useObserver(options?)`.

```ts
import { observer } from '@formivue/reactive-vue'

// suit les lectures des modèles Formivue pendant le rendu
// et relance le rendu quand ces valeurs changent
const FormStatePanel = observer(
  defineComponent({
    setup: () => () => h('pre', JSON.stringify(form.values)),
  }),
)
```

Dans `setup()`, `useObserver()` associe un `Tracker` à `$forceUpdate` et le libère dans `onBeforeUnmount`. Un ordonnanceur facultatif `scheduler: (updater) => void` contrôle la mise à jour.
