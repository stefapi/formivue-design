// Track one property, then stop listening before exporting plain values.
// Suivre une propriété puis couper l’abonnement avant d’exporter les valeurs.
import {
  observable,
  reaction,
  observe,
  toJS,
  isObservable,
  raw,
} from '@formivue/reactive'
const address = observable({ city: 'Lyon' })
const stop = reaction(
  () => address.city,
  (city, previous) => console.log(previous, city),
)
const unwatch = observe(address, (change) => console.log(change))
address.city = 'Tours'
stop()
unwatch()
if (isObservable(address)) console.log(toJS(address), raw(address))
const count = observable.box(1)
count.set(count.get() + 1)
