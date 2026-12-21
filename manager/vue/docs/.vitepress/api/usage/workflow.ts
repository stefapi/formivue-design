// Save a pending request, restore it, then record the manager’s decision on the review step.
// Enregistrer une demande en attente, la restaurer puis consigner la décision du responsable à l’étape review.
import {
  createWorkflow,
  restoreWorkflow,
  validateWorkflowSnapshot,
} from '@formivue/workflow'
const workflow = createWorkflow({
  name: 'Travel',
  version: '1.0',
  steps: [{ id: 'review', name: 'Review', role: 'manager' }],
})
workflow.submit('alice', { city: 'Lyon' })
const saved = JSON.stringify(workflow.snapshot())
const snapshot: unknown = JSON.parse(saved)
validateWorkflowSnapshot(snapshot)
const restored = restoreWorkflow(snapshot)
const result = restored.decide('review', 'approve', {
  id: 'sam',
  roles: ['manager'],
})
console.log(result.status)
