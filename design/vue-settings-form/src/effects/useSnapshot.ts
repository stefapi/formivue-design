// vue-settings-form — useSnapshot (port verbatim de l'ère : effet formivue,
// debounce 1s → operation.snapshot('update:node:props')).
import type { Operation } from '@formivue-design/core'
import { onFieldInputValueChange } from '@formivue/core'

let timeRequest: any = null

export const useSnapshot = (operation: Operation) => {
  onFieldInputValueChange('*', (field) => {
    // Action editors publish an entire document once per explicit Apply.
    if (field.path.toString() === 'x-actions') {
      operation.snapshotNow('update:node:actions')
      return
    }
    const history = operation.workspace.history
    const checkpoint = history.list()[history.current]
    clearTimeout(timeRequest)
    timeRequest = setTimeout(() => {
      // A synchronous translation commit has already captured this input.
      if (history.list()[history.current] !== checkpoint) return
      operation.snapshot('update:node:props')
    }, 1000)
  })
}
