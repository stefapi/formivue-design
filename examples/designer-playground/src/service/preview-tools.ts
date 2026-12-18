import type { InjectionKey, VNodeChild } from 'vue'
import type { Form } from '@formivue/core'
import type { HttpTransport } from '@formivue-design/vue-ui'

export const PreviewToolsKey: InjectionKey<
  (form: Form, http?: HttpTransport) => VNodeChild
> = Symbol('PreviewTools')
