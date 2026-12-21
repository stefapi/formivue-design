// Load only the advanced input family. Keep the paired renderer and designer components together. The inputs subpath supplies a ready-made `advancedExtension`. The returned registry exposes the controls for both canvas and preview.
// Chargez uniquement la famille des saisies avancées. Conservez ensemble les composants de conception et de rendu. Le sous-chemin inputs fournit une `advancedExtension` prête à l’emploi. Le registre obtenu expose les contrôles du canevas et de l’aperçu.
import { advancedExtension } from '@formivue-design/shadcn-advanced-designer/inputs'
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
const registry = createExtensionRegistry([advancedExtension])
console.log(registry.components, registry.materials)
