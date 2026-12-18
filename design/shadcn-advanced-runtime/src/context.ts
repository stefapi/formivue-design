import type { InjectionKey, Ref } from 'vue'
import type { AdvancedOption } from './fields'
import type { WorkflowDisplay } from './summary'
export interface SuggestionOption extends AdvancedOption {
  prefix?: string
}
export interface SuggestionRequest {
  field: string
  connector: string
  query: string
  prefix: string
  signal: AbortSignal
}
export type SuggestionLoader = (
  request: SuggestionRequest,
) => Promise<readonly SuggestionOption[]>
export const SuggestionLoaderKey: InjectionKey<SuggestionLoader> = Symbol(
  'Formivue suggestions',
)

export const WorkflowDisplayKey: InjectionKey<
  Readonly<Ref<WorkflowDisplay | undefined>>
> = Symbol('Workflow display')
