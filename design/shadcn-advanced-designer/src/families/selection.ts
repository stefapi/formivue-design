import { Combobox } from '../components/Combobox'
import { ToggleGroup } from '../components/ToggleGroup'
import { TreeTransfer, TableTransfer } from '../components/transfers'
import { MultiDatePicker, ColorPicker } from '../components/pickers'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/selection'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { Combobox as ComboboxSchema } from '../schemas/Combobox'
import { ToggleGroup as ToggleGroupSchema } from '../schemas/ToggleGroup'
import {
  TreeTransfer as TreeTransferSchema,
  TableTransfer as TableTransferSchema,
} from '../schemas/transfers'
import {
  MultiDatePicker as MultiDatePickerSchema,
  ColorPicker as ColorPickerSchema,
} from '../schemas/pickers'
import { Combobox as ComboboxLocale } from '../locales/Combobox'
import { ToggleGroup as ToggleGroupLocale } from '../locales/ToggleGroup'
import {
  TreeTransfer as TreeTransferLocale,
  TableTransfer as TableTransferLocale,
} from '../locales/transfers'
import {
  MultiDatePicker as MultiDatePickerLocale,
  ColorPicker as ColorPickerLocale,
} from '../locales/pickers'
export {
  Combobox,
  ToggleGroup,
  TreeTransfer,
  TableTransfer,
  MultiDatePicker,
  ColorPicker,
}
export const AdvancedDesignerComponents = {
  Combobox,
  ToggleGroup,
  TreeTransfer,
  TableTransfer,
  MultiDatePicker,
  ColorPicker,
}
export const AdvancedSchemas = {
  Combobox: ComboboxSchema,
  ToggleGroup: ToggleGroupSchema,
  TreeTransfer: TreeTransferSchema,
  TableTransfer: TableTransferSchema,
  MultiDatePicker: MultiDatePickerSchema,
  ColorPicker: ColorPickerSchema,
}
export const AdvancedLocales = {
  Combobox: ComboboxLocale,
  ToggleGroup: ToggleGroupLocale,
  TreeTransfer: TreeTransferLocale,
  TableTransfer: TableTransferLocale,
  MultiDatePicker: MultiDatePickerLocale,
  ColorPicker: ColorPickerLocale,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
