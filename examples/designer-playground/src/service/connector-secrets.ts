import type { InjectionKey } from 'vue'
import type { ConnectorSecrets, ConnectorDocument } from '@formivue/connectors'

export const ConnectorSecretsKey: InjectionKey<ConnectorSecrets> =
  Symbol('Connector session')

// Keep a private draft per dialog. Cancelling never commits newly typed credentials.
export function copySecrets(
  source: ConnectorSecrets,
  target: ConnectorSecrets,
  doc?: ConnectorDocument,
) {
  target.clear()
  for (const item of doc?.connectors ?? []) {
    for (const entry of item.headers ?? []) {
      if ('secret' in entry) {
        const value = source.resolve(item, entry)
        if (value) target.set(item, entry, value)
      }
    }
  }
}
