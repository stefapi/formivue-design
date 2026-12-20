import { createConnectorActions } from '@formivue/actions/connectors'
import type { Form } from '@formivue/core'
import type { ConnectorTransport, ResolveHeader } from '@formivue/connectors'
export { trackConnectorInputs } from '@formivue/actions/connectors'

export function formConnectors(
  form: Form,
  transport: ConnectorTransport,
  resolve?: ResolveHeader,
) {
  return createConnectorActions(form, { transport, resolve })
}
