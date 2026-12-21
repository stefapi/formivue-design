// Build an extension registry for the full chart palette. Inspect the component keys before adding them to the canvas. `chartExtension` is a registry entry. Use `registry.palette` to populate the toolbox and `registry.materials` for rendering.
// Construisez un registre pour la palette complète de graphiques. Examinez les clés avant de les ajouter au canevas. `chartExtension` est une entrée du registre. Utilisez `registry.palette` pour alimenter la boîte à outils et `registry.materials` pour le rendu.
import { chartExtension } from '@formivue-design/charts-designer'
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
const registry = createExtensionRegistry([chartExtension])
console.log(Object.keys(registry.components))
