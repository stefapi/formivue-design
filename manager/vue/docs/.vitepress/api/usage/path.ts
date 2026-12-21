// Use the same path for a read, a write and a deletion. Static helpers accept the object and path separately.
// Réutiliser un chemin pour lire, modifier et supprimer une valeur. Les méthodes statiques reçoivent séparément l’objet et le chemin.
import { Path } from '@formivue/path'
const order = { stops: [{ city: 'Tours' }] }
const path = Path.parse('stops.0.city')
console.log(path.toString(), path.toArr(), path.parent().toString())
if (path.existIn(order)) console.log(path.getIn(order))
path.setIn(order, 'Paris')
console.log(path.match('stops.0.city'))
path.deleteIn(order)
path.ensureIn(order, 'Lyon')
const second = Path.parse('stops').concat(1, 'city')
console.log(second.slice(0, 2).toString())
Path.setIn(order, 'stops.0.city', 'Lille')
if (Path.existIn(order, 'stops.0.city')) Path.deleteIn(order, 'stops.0.city')
Path.ensureIn(order, 'stops.0.city', 'Tours')
