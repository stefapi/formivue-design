import { GlobalRegistry } from '@formivue-design/core'
import type { InjectionKey } from 'vue'

export type Appearance = 'decorator' | 'component-style' | 'decorator-style'
export const appearanceKey: InjectionKey<Appearance> = Symbol('appearance')
export const appearanceText = (key: string) =>
  GlobalRegistry.getDesignerMessage('SettingComponents.Appearance.' + key)

export const styleCaptionKey: InjectionKey<() => string | undefined> =
  Symbol('styleCaption')
