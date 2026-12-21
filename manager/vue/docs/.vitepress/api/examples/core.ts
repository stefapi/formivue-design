// Create a field before querying it. The field writes through to the form, so the path lookup returns Lyon. Pass starting values in `initialValues`. The returned `Form` owns the fields. Use `form.values` for current data and `form.validate()` before saving.
// Créez le champ avant de le rechercher. Son écriture se propage au formulaire et la lecture du chemin renvoie Lyon. Passez les données de départ dans `initialValues`. Le `Form` retourné gère les champs. Lisez les données courantes dans `form.values` et appelez `form.validate()` avant la sauvegarde.
import { createForm } from '@formivue/core'
import { Path } from '@formivue/path'
const form = createForm()
const city = form.createField({ name: 'city' })
city.setValue('Lyon')
console.log(Path.getIn(form.values, 'city'))
