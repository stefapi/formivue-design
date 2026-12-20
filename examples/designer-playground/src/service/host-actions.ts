import {
  hostActionCatalog,
  registerHostActions,
  type ActionRegistry,
} from '@formivue/actions'
import { message } from '../../../shared/language'

// The designer receives only serializable choices. Each preview supplies its own callbacks.
export function previewHostCatalog() {
  return hostActionCatalog([
    {
      type: 'host.emit',
      id: 'preview.message',
      name: message([
        'Show a message',
        'Afficher un message',
        'Mostrar un mensaje',
      ]),
      inputs: { message: 'string' },
    },
    {
      type: 'host.call',
      id: 'preview.formatAmount',
      name: message([
        'Format a euro amount',
        'Formater un montant en euros',
        'Formatear un importe en euros',
      ]),
      inputs: { amount: 'number' },
      outputs: { formatted: 'string' },
    },
  ])
}
export function registerPreviewHost(
  registry: ActionRegistry,
  locale: () => string,
  show: (text: string) => void,
  allow: () => boolean,
) {
  const [notification, format] = previewHostCatalog()
  return registerHostActions(registry, [
    { ...notification, allow, run: ({ input }) => show(String(input.message)) },
    {
      ...format,
      allow,
      run: async ({ input }) => ({
        formatted: new Intl.NumberFormat(locale(), {
          style: 'currency',
          currency: 'EUR',
        }).format(Number(input.amount)),
      }),
    },
  ])
}
