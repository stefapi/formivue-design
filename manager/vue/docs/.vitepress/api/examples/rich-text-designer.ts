// Collect palette entries and settings sections for the rich text field. Use the paired runtime on the published form. `richTextDesigner` supplies the component, sections and palette entries. The extension registry combines them with the other selected families.
// Rassemblez les entrées de palette et les réglages du texte riche. Utilisez le runtime associé sur le formulaire publié. `richTextDesigner` fournit le composant, les sections et les éléments de palette. Le registre d’extensions les combine avec les autres familles sélectionnées.
import { richTextDesigner } from '@formivue-design/rich-text-designer'
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
const registry = createExtensionRegistry([richTextDesigner])
console.log(registry.palette, registry.sections)
