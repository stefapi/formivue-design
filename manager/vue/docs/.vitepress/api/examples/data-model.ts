// Reopen a saved archive and extract the canvas export. Keep the original state when saving the complete project. `parseDocumentProject` expects archive text and returns a validated archive. `stringifyDocumentProject` takes the canvas and editing state as separate arguments.
// Rouvrez une archive et extrayez le schéma du canevas. Conservez l’état d’origine pour sauvegarder le projet complet. `parseDocumentProject` attend le texte de l’archive et renvoie une archive validée. `stringifyDocumentProject` reçoit séparément le canevas et l’état d’édition.
import {
  parseDocumentProject,
  stringifyDocumentProject,
} from '@formivue-design/data-model'
import { transformToSchema } from '@formivue-design/formivue-transformer'
export function reopen(json: string) {
  const { canvas, state } = parseDocumentProject(json)
  return {
    preview: transformToSchema(canvas),
    project: stringifyDocumentProject(canvas, state),
  }
}
