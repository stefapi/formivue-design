// vue-settings-form — types publics (port de l'ère ; types React → Vue,
// table §1.5 du plan).
import type { CSSProperties, Component } from 'vue'
import type {
  DocumentContractRegistry,
  TranslationModel,
} from '@formivue-design/formivue-transformer'
import type { Form } from '@formivue/core'

import type { SettingsProfile, SettingsSection } from './sections'
export interface ISettingFormProps {
  actionHost?: readonly import('@formivue/actions').HostActionChoice[]
  actionWorkflow?:
    readonly import('./components/ActionSetter/model').ApprovalChoice[] | null
  actionRules?: readonly import('./components/ActionSetter/model').RuleChoice[]
  actionConnectors?: readonly import('./components/ActionSetter/model').ConnectorChoice[]
  actionSources?: readonly (Omit<
    import('@formivue/shared/expressions').Reference,
    'kind'
  > & { label?: string; type?: string })[]
  translationFocus?: {
    componentId: string
    setting: string
    itemPath?: string
    takeFocus: () => string | undefined
  }
  languageEditing?: {
    blocker?: { message: string; resolve: () => void }
    formatError?: (error: unknown) => string
  }
  commitTranslation?: (
    node: import('@formivue-design/core').TreeNode,
    patch: Record<string, unknown>,
  ) => void
  translationModel?: (componentId: string) => TranslationModel | undefined
  contracts?: DocumentContractRegistry
  profile?: SettingsProfile
  sections?: readonly SettingsSection[]
  className?: string
  style?: CSSProperties
  uploadAction?: string
  components?: Record<string, Component>
  effects?: (form: Form) => void
  scope?: any
}
