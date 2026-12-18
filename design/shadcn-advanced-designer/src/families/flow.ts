import { Questionnaire, QuestionnaireStep } from '../components/Questionnaire'
import { Stepper, StepperStep } from '../components/Stepper'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/flow'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { Questionnaire as QuestionnaireSchema } from '../schemas/Questionnaire'
import { Stepper as StepperSchema } from '../schemas/Stepper'
import { QuestionnaireStep as QuestionnaireStepSchema } from '../schemas/QuestionnaireStep'
import { StepperStep as StepperStepSchema } from '../schemas/StepperStep'
import { Questionnaire as QuestionnaireLocale } from '../locales/Questionnaire'
import { Stepper as StepperLocale } from '../locales/Stepper'
import { QuestionnaireStep as QuestionnaireStepLocale } from '../locales/QuestionnaireStep'
import { StepperStep as StepperStepLocale } from '../locales/StepperStep'
export { Questionnaire, Stepper, QuestionnaireStep, StepperStep }
export const AdvancedDesignerComponents = {
  Questionnaire,
  Stepper,
  QuestionnaireStep,
  StepperStep,
}
export const AdvancedSchemas = {
  Questionnaire: QuestionnaireSchema,
  Stepper: StepperSchema,
  QuestionnaireStep: QuestionnaireStepSchema,
  StepperStep: StepperStepSchema,
}
export const AdvancedLocales = {
  Questionnaire: QuestionnaireLocale,
  Stepper: StepperLocale,
  QuestionnaireStep: QuestionnaireStepLocale,
  StepperStep: StepperStepLocale,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
