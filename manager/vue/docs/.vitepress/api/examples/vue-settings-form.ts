// Mount inside a designer workspace. The panel follows selection and resolves custom editors by name. `profile` controls visible settings. `components` maps schema keys to Vue components. The panel writes changes to the selected node.
// Montez le panneau dans un espace du designer. Il suit la sélection et résout les éditeurs personnalisés par nom. `profile` contrôle les réglages visibles. `components` associe des clés du schéma aux composants Vue. Le panneau écrit les changements dans le nœud sélectionné.
import { h } from 'vue'
import { SettingsForm } from '@formivue-design/vue-settings-form'
import {
  DataSourceSetter,
  ValidatorSetter,
} from '@formivue-design/formivue-setters'
export const Panel = () =>
  h(SettingsForm, {
    profile: 'developer',
    components: { DataSourceSetter, ValidatorSetter },
  })
