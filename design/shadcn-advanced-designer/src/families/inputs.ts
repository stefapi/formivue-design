import { TagsInput } from '../components/TagsInput'
import { InputOTP } from '../components/InputOTP'
import { AutoComplete, Mentions } from '../components/suggestions'
import { RangeSlider } from '../components/RangeSlider'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/inputs'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { TagsInput as TagsInputSchema } from '../schemas/TagsInput'
import { InputOTP as InputOTPSchema } from '../schemas/InputOTP'
import {
  AutoComplete as AutoCompleteSchema,
  Mentions as MentionsSchema,
} from '../schemas/suggestions'
import { RangeSlider as RangeSliderSchema } from '../schemas/RangeSlider'
import { TagsInput as TagsInputLocale } from '../locales/TagsInput'
import { InputOTP as InputOTPLocale } from '../locales/InputOTP'
import {
  AutoComplete as AutoCompleteLocale,
  Mentions as MentionsLocale,
} from '../locales/suggestions'
import { RangeSlider as RangeSliderLocale } from '../locales/RangeSlider'
export { TagsInput, InputOTP, AutoComplete, Mentions, RangeSlider }
export const AdvancedDesignerComponents = {
  TagsInput,
  InputOTP,
  AutoComplete,
  Mentions,
  RangeSlider,
}
export const AdvancedSchemas = {
  TagsInput: TagsInputSchema,
  InputOTP: InputOTPSchema,
  AutoComplete: AutoCompleteSchema,
  Mentions: MentionsSchema,
  RangeSlider: RangeSliderSchema,
}
export const AdvancedLocales = {
  TagsInput: TagsInputLocale,
  InputOTP: InputOTPLocale,
  AutoComplete: AutoCompleteLocale,
  Mentions: MentionsLocale,
  RangeSlider: RangeSliderLocale,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
