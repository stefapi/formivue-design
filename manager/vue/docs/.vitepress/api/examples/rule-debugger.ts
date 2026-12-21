// Use the default slot to send evaluations to the trace panel. Create the engine on demand to avoid subscriptions during rendering. The default slot receives `onTrace`. The debugger retains up to `limit` traces for this mounted panel.
// Utilisez le slot par défaut pour envoyer les évaluations au panneau de traces. Créez le moteur à la demande pour éviter les abonnements pendant le rendu. Le slot par défaut reçoit `onTrace`. Le débogueur conserve jusqu’à `limit` traces pour ce panneau monté.
import { h } from 'vue'
import { RuleDebugger } from '@formivue-design/rule-debugger'
import {
  createRuleEngine,
  type RuleDocument,
  type RuleTrace,
} from '@formivue/rules'
import { createForm } from '@formivue/core'
export function debug(rules: RuleDocument) {
  const form = createForm()
  form.createField({ name: 'city' })
  return h(
    RuleDebugger,
    { limit: 10 },
    {
      default: ({ onTrace }: { onTrace: (t: RuleTrace) => void }) =>
        h(
          'button',
          {
            onClick: () =>
              createRuleEngine({ form, rules, onTrace }).evaluate(),
          },
          'Test',
        ),
    },
  )
}
