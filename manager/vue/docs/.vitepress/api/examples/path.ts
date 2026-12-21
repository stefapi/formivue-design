// Read the first row after changing it via the form. Numeric segments address array positions. `Path.getIn(source, pattern)` reads a value. `Path.setIn` writes into the supplied object. The same class is available as `FormPath` from `@formivue/shared`.
// Lisez la première ligne après modification via le formulaire. Les segments numériques désignent les positions du tableau. `Path.getIn(source, pattern)` lit une valeur. `Path.setIn` écrit dans l’objet fourni. La même classe est disponible sous le nom `FormPath` dans `@formivue/shared`.
import { Path } from '@formivue/path'
import { createForm } from '@formivue/core'
const form = createForm({ initialValues: { stops: [{ city: 'Lyon' }] } })
form.setValuesIn('stops.0.city', 'Tours')
console.log(Path.getIn(form.values, 'stops.0.city'))
