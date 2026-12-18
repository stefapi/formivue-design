# Réactivité de Formivue et de Vue

Quel système doit observer une valeur lors du rendu d’un formulaire ?

## Choisir selon la donnée

| Besoin                                         | API                                      |
| ---------------------------------------------- | ---------------------------------------- |
| État local, références et propriétés calculées | Vue avec `ref`, `computed` et `watch`    |
| Valeurs et état des champs                     | `@formivue/core` et `@formivue/reactive` |
| Afficher les changements dans Vue              | `observer` de `@formivue/reactive-vue`   |

## Pourquoi le moteur est autonome

Le moteur peut valider des données dans Node ou dans un worker. `@formivue/reactive` suit les dépendances entre formulaire et champs et regroupe les modifications synchrones.

## Le rôle de `@formivue/reactive-vue`

`observer(component)` repère les valeurs Formivue lues pendant le rendu, par exemple `form.values` ou `field.display`. Il planifie un nouveau rendu si elles changent. Le composant conserve ses propriétés, événements et emplacements Vue.

```ts
import { observer } from '@formivue/reactive-vue'
import { observable } from '@formivue/reactive'

const model = observable({ count: 0 })

const Counter = observer(
  defineComponent({
    setup() {
      // lire model.count pendant le rendu crée la dépendance
      return () =>
        h('button', { onClick: () => model.count++ }, String(model.count))
    },
  }),
)
```

## Séparer les abonnements

```ts
// À éviter
const myModel = reactive({ count: 0 }) // réactivité Vue
autorun(() => render(myModel.count)) // suivi Formivue

// Un système par couche
const ui = ref(0) // Vue pour l’interface
const formState = observable({ drafts: {} }) // Formivue pour les champs
const MyComponent = observer(
  defineComponent({
    setup() {
      return () => h('div', String(ui.value) + JSON.stringify(formState.drafts))
    },
  }),
)
```

Un `autorun` Formivue ne suit pas une `ref` Vue. De même, un `watch` Vue ne détecte pas les mutations internes d’un observable Formivue.

1. Gardez les interactions locales dans Vue.
2. Confiez l’état des champs au moteur.
3. Utilisez `observer` pour les afficher dans Vue.

## Cas particuliers

`shallowRef(form)` suit le remplacement de la référence. Utilisez `observer` pour suivre les champs. Les équivalents de `toRaw` et `markRaw` côté Formivue sont `raw` et `markRaw` de `@formivue/reactive`.
