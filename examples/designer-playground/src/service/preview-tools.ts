import type { InjectionKey, VNodeChild } from 'vue'
import type { Form } from '@formivue/core'
import type { HttpTransport } from '@formivue-design/vue-ui'

import type { ActionRegistry } from '@formivue/actions'
import type { createConnectorActions } from '@formivue/actions/connectors'
import type { ConnectorDocument } from '@formivue/connectors'

export const PreviewToolsKey: InjectionKey<
  (
    form: Form,
    http?: HttpTransport,
    shared?: PreviewConnectors['session'],
  ) => VNodeChild
> = Symbol('PreviewTools')

export type PreviewConnectors = {
  session: ReturnType<typeof createConnectorActions>
  registry: ActionRegistry
}
export const PreviewConnectorsKey: InjectionKey<
  (
    form: Form,
    document: ConnectorDocument,
    http: HttpTransport | undefined,
    read: (key: string) => unknown,
  ) => PreviewConnectors
> = Symbol('PreviewConnectors')
