// Read observable state inside the render function so the paragraph updates when the city changes. `observer` accepts a component and optional scheduling options. Render its return value as a Vue component.
// Lisez l’état observable dans le rendu pour actualiser le paragraphe à chaque changement de ville. `observer` reçoit un composant et des options de planification facultatives. Utilisez le résultat comme composant Vue.
import { defineComponent, h } from 'vue'
import { observer } from '@formivue/reactive-vue'
import { observable } from '@formivue/reactive'
export const trip = observable({ city: 'Lyon' })
export const Destination = observer(
  defineComponent({ setup: () => () => h('p', trip.city) }),
)
