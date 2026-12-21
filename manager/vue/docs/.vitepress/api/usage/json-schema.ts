// Build a field in a schema, then change the data through a JSON Pointer. The schema and the values are separate objects.
// Ajouter un champ au schéma puis modifier les données à l’aide d’un pointeur JSON. Le schéma et les valeurs sont deux objets distincts.
import {
  Schema,
  applyJsonPatch,
  copyJson,
  jsonPointer,
  pointerSegments,
  valueAt,
  isJsonObject,
} from '@formivue/json-schema'
const schema = new Schema({ type: 'object' })
schema.addProperty('city', { type: 'string', title: 'Destination' })
console.log(schema.mapProperties((field, key) => [key, field.title]))
const saved = schema.toJSON()
console.log(Schema.isSchemaInstance(schema), saved.properties)
const data = copyJson({ city: 'Lyon' })
const path = jsonPointer(['city'])
const updated = applyJsonPatch(data, [{ op: 'replace', path, value: 'Tours' }])
if (isJsonObject(updated)) console.log(valueAt(updated, pointerSegments(path))) // Tours
schema.removeProperty('city')
