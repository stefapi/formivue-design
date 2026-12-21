// Check which data types a matrix accepts and compile the document with the extended registry. `resolve` returns the contract for the component key. MatrixTable expects an object. A duplicate contract key causes a validation error.
// Vérifiez les types de données acceptés par une matrice et compilez le document avec le registre étendu. `resolve` renvoie le contrat associé à la clé du composant. MatrixTable attend un objet. Un doublon de clé de contrat provoque une erreur de validation.
import { advancedDocumentContracts } from '@formivue-design/data-schema-advanced'
import {
  createDocumentContractRegistry,
  compileFormDocuments,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
const contracts = createDocumentContractRegistry([advancedDocumentContracts])
console.log(contracts.resolve('MatrixTable')?.types)
export const compileMatrix = (docs: FormDocuments) =>
  compileFormDocuments(docs, { contracts })
