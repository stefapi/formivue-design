// Register the validator editor with the properties panel. The settings schema can now reference ValidatorSetter as its component. The setter takes the current definition in `value` and calls `onChange` with the updated validation rules.
// Enregistrez l’éditeur de validation dans le panneau de propriétés. Le schéma de réglages peut alors référencer ValidatorSetter comme composant. L’éditeur reçoit la définition courante dans `value` et appelle `onChange` avec les nouvelles règles de validation.
import { h } from 'vue'
import { SettingsForm } from '@formivue-design/vue-settings-form'
import { ValidatorSetter } from '@formivue-design/formivue-setters'
const components = { ValidatorSetter }
export const ValidationPanel = () => h(SettingsForm, { components })
