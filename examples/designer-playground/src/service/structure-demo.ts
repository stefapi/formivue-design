import { isTravelPost, travelResponse } from './travel-connectors'
import type {
  ConnectorDocument,
  ConnectorTransport,
  ConnectorPart,
  RestConnector,
} from '@formivue/connectors'
import { message } from '../../../shared/language'

import type { WorkflowGraph } from '@formivue/workflow'

const confirmation = '/__formivue_demo__/confirm'
const endpoint = '/__formivue_demo__/order'
export const isPlaygroundPost = ({
  method,
  url,
}: Pick<RestConnector, 'url' | 'method'>) =>
  (url === endpoint || url === confirmation || isTravelPost(url)) &&
  method === 'POST'

export function orderConnectors(): ConnectorDocument {
  const parts: ConnectorPart[] = [
    { kind: 'field', name: 'customer', path: 'account' },
    { kind: 'field', name: 'total', path: 'amount' },
    { kind: 'literal', name: 'tag', value: 'web' },
    { kind: 'literal', name: 'tag', value: 'priority' },
  ]
  function post(
    id: string,
    name: string,
    body: RestConnector['body'],
  ): RestConnector {
    return {
      id,
      name,
      method: 'POST',
      url: endpoint,
      parameters: [],
      body,
      output: { kind: 'value', field: 'note', path: 'receipt.summary' },
    }
  }
  return {
    version: '1.0',
    connectors: [
      post(
        'order',
        message(['Order · JSON', 'Commande · JSON', 'Pedido · JSON']),
        {
          kind: 'json',
          value: {
            kind: 'object',
            properties: {
              customer: {
                kind: 'object',
                properties: { code: { kind: 'field', path: 'account' } },
              },
              total: { kind: 'field', path: 'amount' },
              tags: {
                kind: 'array',
                items: [
                  { kind: 'literal', value: 'web' },
                  { kind: 'literal', value: 'priority' },
                ],
              },
            },
          },
        },
      ),
      post('encoded', 'URL-encoded', { kind: 'urlencoded', parts }),
      post('multipart', 'Multipart', {
        kind: 'multipart',
        parts: parts.map((part) => ({ ...part })),
      }),
    ],
  }
}

export function approvalDemo() {
  const order = orderConnectors().connectors[0]
  const confirm = message([
    'Confirm order',
    'Confirmer la commande',
    'Confirmar pedido',
  ])
  const review = message([
    'Manager approval',
    'Accord du responsable',
    'Aprobación del responsable',
  ])
  const recovery = message([
    'Manual review',
    'Contrôle manuel',
    'Control manual',
  ])
  const field = (path: string) => ({ kind: 'field' as const, path })
  const connectors: ConnectorDocument = {
    version: '1.0',
    connectors: [
      order,
      {
        ...order,
        id: 'confirm',
        name: confirm,
        url: confirmation,
        body: {
          kind: 'json',
          value: {
            kind: 'object',
            properties: {
              order: field('$steps.order.value'),
              requester: field('$context.requester'),
              reviewer: field('$steps.review.actor'),
              locale: field('$context.locale'),
              total: field('amount'),
            },
          },
        },
      },
    ],
  }
  const workflow: WorkflowGraph = {
    name: message([
      'Order approval',
      'Validation de commande',
      'Validación de pedido',
    ]),
    version: '2.0',
    steps: [
      { id: 'order', kind: 'connector', ref: 'order', name: order.name },
      { id: 'review', role: 'manager', name: review },
      { id: 'confirm', kind: 'connector', ref: 'confirm', name: confirm },
      { id: 'manual', role: 'support', name: recovery },
    ],
    transitions: [
      { from: null, on: 'submit', to: 'order' },
      { from: 'order', on: 'success', to: 'review' },
      { from: 'review', on: 'approve', to: 'confirm' },
      { from: 'confirm', on: 'failure', to: 'manual' },
    ],
  }
  return { connectors, workflow }
}

// Reserved playground route. Return only the order summary, never headers or file contents.
export const playgroundTransport: ConnectorTransport = async (url, init) => {
  if (
    init.method === 'GET' &&
    url.split('?')[0] === '/__formivue_demo__/offices'
  ) {
    const city = new URL(url, 'https://playground.invalid').searchParams.get(
      'city',
    )
    const names =
      city === 'lyon'
        ? ['Part-Dieu', 'Confluence']
        : city === 'madrid'
          ? ['Atocha', 'Castellana']
          : city === 'paris'
            ? ['Bercy', 'La Défense']
            : []
    return Response.json({
      offices: names.map((name, i) => ({ name, id: city + '-' + i })),
    })
  }
  if (init.method === 'POST' && isTravelPost(url))
    return travelResponse(url, init)
  if (url === confirmation && init.method === 'POST') {
    const { order, requester, reviewer, locale, total } = JSON.parse(
      String(init.body),
    )
    if (
      !(Number(total) > 0) ||
      ![order, requester, reviewer, locale].every(
        (v) => typeof v === 'string' && v.trim(),
      )
    )
      return Response.json({ error: 'Invalid confirmation' }, { status: 422 })
    return Response.json({
      receipt: {
        summary:
          order + ' · ' + requester + ' → ' + reviewer + ' (' + locale + ')',
      },
    })
  }
  if (url !== endpoint || init.method !== 'POST') return fetch(url, init)
  const { body } = init
  const form =
    body instanceof FormData
      ? body
      : new Headers(init.headers)
            .get('Content-Type')
            ?.startsWith('application/x-www-form-urlencoded')
        ? new URLSearchParams(String(body))
        : undefined
  const order = form
    ? {
        customer: { code: form.get('customer') },
        total: form.get('total'),
        tags: form.getAll('tag'),
      }
    : JSON.parse(String(body))
  const { customer, total, tags } = order ?? {}
  if (
    typeof customer?.code !== 'string' ||
    !['string', 'number'].includes(typeof total) ||
    !Array.isArray(tags) ||
    tags.some((v: unknown) => typeof v !== 'string')
  )
    return Response.json({ error: 'Invalid order' }, { status: 400 })
  return Response.json({
    receipt: {
      summary: [customer.code, total + ' €', ...tags].join(' · '),
      tags,
    },
  })
}
