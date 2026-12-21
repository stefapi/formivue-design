// Create a variant and serialize its three files. The original form keeps its own data.
// Créer une variante et sérialiser ses trois fichiers. Le formulaire de référence conserve ses données.
import {
  splitFormSchema,
  assertSafeDocumentUi,
  visitUiNodes,
  generateFormDataSchema,
  createFormDocumentProject,
  createFormDocumentVariant,
  exportFormDocumentVariant,
  stringifyFormDocuments,
  parseFormDocuments,
  compileFormDocuments,
} from '@formivue-design/formivue-transformer'
const docs = splitFormSchema(
  {
    schema: {
      type: 'object',
      properties: { city: { type: 'string', 'x-component': 'Input' } },
    },
  },
  { city: 'Paris' },
)
assertSafeDocumentUi(docs.ui)
visitUiNodes(docs.ui, (node) => console.log(node.bind))
console.log(generateFormDataSchema(docs.ui))
const project = createFormDocumentProject(docs)
const next = createFormDocumentVariant(project, 'Lyon')
const variant = exportFormDocumentVariant(next, 'Lyon')
variant.data.city = 'Lyon'
const files = stringifyFormDocuments(variant)
const restored = parseFormDocuments(files)
console.log(compileFormDocuments(restored).schema, docs.data.city)
