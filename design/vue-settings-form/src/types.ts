// vue-settings-form — types publics (port de l'ère ; types React → Vue,
// table §1.5 du plan).
import type { CSSProperties, Component } from 'vue'
import type { Form } from '@formivue/core'

import type { SettingsProfile, SettingsSection } from './sections'
export interface ISettingFormProps {
  profile?: SettingsProfile
  sections?: readonly SettingsSection[]
  className?: string
  style?: CSSProperties
  uploadAction?: string
  components?: Record<string, Component>
  effects?: (form: Form) => void
  scope?: any
}
