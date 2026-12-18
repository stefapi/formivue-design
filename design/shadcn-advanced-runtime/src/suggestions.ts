import { connect, mapProps } from '@formivue/vue'
import { labelFromField, optionsFromField } from './fields'
import { suggestionControl, AutoCompleteInput } from './suggestion-control'
function bindSuggestions(control: typeof AutoCompleteInput) {
  return connect(
    control,
    labelFromField,
    optionsFromField,
    mapProps((_, field) => ({
      readPretty: field.pattern === 'readPretty',
      fieldPath: field.path.toString(),
    })),
  )
}
export const AutoComplete = bindSuggestions(AutoCompleteInput)
export const Mentions = bindSuggestions(suggestionControl(true))
