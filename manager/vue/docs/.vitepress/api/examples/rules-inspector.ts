// Pass the inspector callback to the engine. Supply a rule document to inspect the last ten evaluations without storing them remotely. `limit` is a positive integer, defaulting to 50. `history[0]` is the latest trace. `subscribe(listener)` returns an unsubscribe function.
// Transmettez le rappel de l’inspecteur au moteur. Fournissez un document de règles pour consulter les dix dernières évaluations en mémoire. `limit` est un entier positif qui vaut 50 par défaut. `history[0]` est la dernière trace. `subscribe(listener)` renvoie la fonction de désabonnement.
import { createRuleInspector } from '@formivue/rules-inspector'
import { createRuleEngine, type RuleDocument } from '@formivue/rules'
import { createForm } from '@formivue/core'
export function inspect(rules: RuleDocument) {
  const form = createForm()
  form.createField({ name: 'city' })
  const inspector = createRuleInspector({ limit: 10 })
  createRuleEngine({ form, rules, onTrace: inspector.onTrace }).evaluate()
  return inspector.history
}
