// Parse a JSON string and validate its structure as a rule document before handing it to the engine. `maxDepth` limits nesting. The parser returns `unknown`, so validate the result against the expected domain format.
// Analysez un texte JSON et validez sa structure comme document de règles avant de le transmettre au moteur. `maxDepth` limite l’imbrication. L’analyseur retourne `unknown`. Validez donc le résultat selon le format métier attendu.
import { parseStructureJson } from '@formivue-design/structure-editor'
import { validateRuleDocument } from '@formivue/rules'
const doc = parseStructureJson('{"version":"1.0","rules":[]}', { maxDepth: 12 })
validateRuleDocument(doc)
console.log(doc.rules.length)
