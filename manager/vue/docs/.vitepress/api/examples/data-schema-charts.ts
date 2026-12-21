// Resolve a bar chart contract before compiling its data bindings. Pass the same registry to the compiler. `resolve(name, props)` returns the matching contract or `undefined`. Pass the actual chart props for contracts that depend on the series configuration.
// Résolvez le contrat du graphique à barres avant de compiler ses liaisons. Passez le même registre au compilateur. `resolve(name, props)` renvoie le contrat correspondant ou `undefined`. Passez les propriétés du graphique si le contrat dépend des séries.
import { chartDocumentContracts } from '@formivue-design/data-schema-charts'
import {
  createDocumentContractRegistry,
  compileFormDocuments,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
const contracts = createDocumentContractRegistry([chartDocumentContracts])
console.log(contracts.resolve('BarChart', {}))
export const compileChart = (docs: FormDocuments) =>
  compileFormDocuments(docs, { contracts })
