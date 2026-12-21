// Build gallery links from the stable template identifier. The host resolves the template query parameter. Both `templates` and `href` are required. The callback receives one project template and returns its destination URL.
// Construisez les liens de la galerie à partir de l’identifiant stable du modèle. L’application interprète le paramètre template. Les propriétés `templates` et `href` sont obligatoires. Le rappel reçoit un modèle de projet et renvoie son URL de destination.
import { h } from 'vue'
import {
  projectTemplates,
  type ProjectTemplate,
} from '@formivue-design/templates'
import { TemplateLibrary } from '@formivue-design/template-library'
const templates = projectTemplates()
const href = (t: ProjectTemplate) => '?template=' + encodeURIComponent(t.id)
export const Gallery = () => h(TemplateLibrary, { templates, href })
