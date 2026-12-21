// Select a validation language for the duration of a check and restore the original language afterwards.
// Choisir la langue des messages pour un contrôle puis rétablir la langue d’origine.
import {
  getValidateLanguage,
  setValidateLanguage,
  parseValidatorDescriptions,
  validate,
} from '@formivue/validator'
const previous = getValidateLanguage()
try {
  setValidateLanguage('fr')
  const rules = parseValidatorDescriptions([{ required: true }, { min: 2 }])
  const result = await validate('', rules)
  console.log(result.error)
} finally {
  setValidateLanguage(previous)
}
