// Start with a French draft and check it against the available fields before handing it to the approval engine. `createWorkflowDocument(locale)` returns a sequential definition with one step. `validWorkflowDraft` checks the definition against the field list and optional resources.
// Partez d’un brouillon français et vérifiez-le avec les champs disponibles avant de le transmettre au moteur d’approbation. `createWorkflowDocument(locale)` renvoie une définition séquentielle avec une étape. `validWorkflowDraft` vérifie la définition à partir des champs et des ressources facultatives.
import {
  createWorkflowDocument,
  validWorkflowDraft,
} from '@formivue-design/workflow-builder'
import { createWorkflow } from '@formivue/workflow'
const draft = createWorkflowDocument('fr')
if (validWorkflowDraft(draft, [])) console.log(createWorkflow(draft))
