import { DataTable } from '../components/DataTable'
import { Matrix, MatrixTable } from '../components/matrix'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/data'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { DataTable as DataTableSchema } from '../schemas/DataTable'
import {
  Matrix as MatrixSchema,
  MatrixTable as MatrixTableSchema,
} from '../schemas/matrix'
import { DataTable as DataTableLocale } from '../locales/DataTable'
import {
  Matrix as MatrixLocale,
  MatrixTable as MatrixTableLocale,
} from '../locales/matrix'
export { DataTable, Matrix, MatrixTable }
export const AdvancedDesignerComponents = { DataTable, Matrix, MatrixTable }
export const AdvancedSchemas = {
  DataTable: DataTableSchema,
  Matrix: MatrixSchema,
  MatrixTable: MatrixTableSchema,
}
export const AdvancedLocales = {
  DataTable: DataTableLocale,
  Matrix: MatrixLocale,
  MatrixTable: MatrixTableLocale,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
