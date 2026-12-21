// Prepare a localized list and validate each template’s rule document before displaying the titles. The optional translation callback receives labels ordered English, French, Spanish. The returned array contains the schema, rules and scenarios for each template.
// Préparez une liste localisée et validez les règles de chaque modèle avant d’afficher les titres. Le rappel facultatif reçoit les libellés dans l’ordre anglais, français, espagnol. Le tableau retourné contient le schéma, les règles et les scénarios de chaque modèle.
import { projectTemplates } from '@formivue-design/templates'
import { validateRuleDocument } from '@formivue/rules'
const templates = projectTemplates((labels) => labels[1])
for (const template of templates) {
  validateRuleDocument(template.rules)
  console.log(template.title)
}
