import type {
  ConnectorBodyNode,
  ConnectorSecrets,
  ConnectorDocument,
  RestConnector,
} from '@formivue/connectors'
import { exampleLocale, message, type Message } from '../../../shared/language'

const base = '/__formivue_demo__/travel/'
const routes = ['booking', 'ticket', 'ledger', 'notice', 'proof'] as const
export const isTravelPost = (url: string) =>
  routes.some((id) => url === base + id)

export function travelInput() {
  return {
    employee: 'Camille Martin',
    city: 'madrid',
    transport: 'rail',
    contact: 'Alex',
    services: ['hotel', 'metro'],
    amount: 720,
    advance: 360,
    reason: message(['Conference', 'Conférence', 'Conferencia']),
  }
}
export function travelSamples() {
  const input = travelInput()
  return {
    ...input,
    services: JSON.stringify(input.services),
    amount: String(input.amount),
    advance: String(input.advance),
    '$context.requester': 'Camille',
    '$context.stepId': 'booking',
    '$context.locale': exampleLocale.value,
    '$context.workflow': message([
      'Travel request',
      'Demande de déplacement',
      'Solicitud de viaje',
    ]),
    '$steps.manager.actor': 'Alex',
    '$steps.finance.actor': 'Sam',
    '$steps.policy.status': 'success',
    '$steps.policy.value': '1200',
    '$steps.booking.value': 'TRV-MADRID-720',
    '$steps.ticket.value': 'TKT-TRV-MADRID-720',
    '$steps.ledger.value': 'EXP-TRV-MADRID-720',
  }
}

export function travelConnectors(): RestConnector[] {
  const post = (
    id: (typeof routes)[number],
    name: Message,
    body: RestConnector['body'],
    field: string,
  ): RestConnector => ({
    id,
    name: message(name),
    method: 'POST',
    url: base + id,
    parameters: [],
    body,
    headers: [{ name: 'X-Travel-Channel', value: 'playground' }],
    output: { kind: 'value', field, path: id + '.reference' },
  })
  const read = (path: string) => ({ kind: 'field' as const, path })
  const object = (
    properties: Record<string, ConnectorBodyNode>,
  ): ConnectorBodyNode => ({ kind: 'object', properties })
  return [
    post(
      'booking',
      [
        'Reserve trip · JSON',
        'Réserver la mission · JSON',
        'Reservar viaje · JSON',
      ],
      {
        kind: 'json',
        value: object({
          trip: object({
            traveller: read('employee'),
            destination: read('city'),
            transport: read('transport'),
            contact: {
              kind: 'if',
              op: 'eq',
              left: read('city'),
              right: { kind: 'literal', value: 'madrid' },
              then: {
                kind: 'if',
                op: 'ne',
                left: read('contact'),
                right: { kind: 'literal', value: null },
                then: read('contact'),
              },
            },
            services: {
              kind: 'map',
              source: read('services'),
              template: object({ code: { kind: 'row', path: '' } }),
            },
          }),
          budget: object({
            total: read('amount'),
            justification: read('reason'),
            balance: {
              kind: 'formula',
              op: 'subtract',
              left: read('amount'),
              right: read('advance'),
            },
          }),
          approval: object({
            workflow: read('$context.workflow'),
            step: read('$context.stepId'),
            requester: read('$context.requester'),
            reviewers: {
              kind: 'array',
              items: [
                read('$steps.manager.actor'),
                read('$steps.finance.actor'),
              ],
            },
            policy: {
              kind: 'if',
              op: 'gte',
              left: read('amount'),
              right: { kind: 'literal', value: 1000 },
              then: object({
                status: read('$steps.policy.status'),
                limit: {
                  kind: 'if',
                  op: 'eq',
                  left: read('$steps.policy.status'),
                  right: { kind: 'literal', value: 'success' },
                  then: read('$steps.policy.value'),
                },
              }),
            },
          }),
        }),
      },
      'reservation',
    ),
    post(
      'ticket',
      ['Issue ticket · XML', 'Émettre le billet · XML', 'Emitir billete · XML'],
      {
        kind: 'xml',
        template:
          '<ticket booking="{{$steps.booking.value}}">\n  <passenger>{{employee}}</passenger>\n  <to>{{city}}</to>\n</ticket>',
      },
      'ticketNumber',
    ),
    post(
      'ledger',
      [
        'Record expenses · URL-encoded',
        'Comptabiliser · URL-encoded',
        'Contabilizar · URL-encoded',
      ],
      {
        kind: 'urlencoded',
        parts: [
          { kind: 'field', name: 'reference', path: '$steps.booking.value' },
          { kind: 'field', name: 'reference', path: '$steps.ticket.value' },
          { kind: 'field', name: 'amount', path: 'amount' },
          { kind: 'literal', name: 'currency', value: 'EUR' },
        ],
      },
      'ledgerEntry',
    ),
    post(
      'notice',
      [
        'Notify traveller · Text',
        'Informer le voyageur · Texte',
        'Avisar al viajero · Texto',
      ],
      {
        kind: 'text',
        template:
          '{{employee}} · {{city}} · {{$steps.ticket.value}} · {{$steps.ledger.value}} · {{$context.locale}}',
      },
      'notification',
    ),
    {
      ...post(
        'proof',
        [
          'Submit receipts · Multipart',
          'Déposer les justificatifs · Multipart',
          'Enviar justificantes · Multipart',
        ],
        {
          kind: 'multipart',
          parts: [
            { kind: 'field', name: 'traveller', path: 'employee' },
            { kind: 'file', name: 'receipt', path: 'receipts' },
          ],
        },
        'proofReference',
      ),
      headers: [
        { name: 'Authorization', scheme: 'Bearer', secret: true },
        { name: 'X-API-Key', secret: true },
        { name: 'X-Travel-Channel', value: 'playground' },
      ],
    },
  ]
}

// Session-only placeholders scoped to the exact local upload endpoint.
export function seedTravelSecrets(
  secrets: ConnectorSecrets,
  doc?: ConnectorDocument,
) {
  const proof = doc?.connectors.find(
    (item) =>
      item.id === 'proof' &&
      item.method === 'POST' &&
      item.url === base + 'proof',
  )
  if (proof)
    for (const header of proof.headers ?? [])
      if ('secret' in header)
        secrets.set(
          proof,
          header,
          header.scheme ? 'demo-travel-token' : 'demo-travel-key',
        )
}

// Called only for the exact POST routes listed above. Never inspect file contents.
export function travelResponse(url: string, init: RequestInit) {
  const id = url.slice(base.length)
  const { body } = init
  const headers = new Headers(init.headers)
  const fail = (error: string, status = 422) =>
    Response.json({ error }, { status })
  const ok = (reference: string) =>
    Response.json({ [id]: { reference, status: 'ok' } })
  if (id === 'proof') {
    if (
      !headers.get('Authorization')?.startsWith('Bearer ') ||
      !headers.has('X-API-Key')
    )
      return fail('Missing credentials', 401)
    const files = body instanceof FormData ? body.getAll('receipt') : []
    if (!files.length || !files.every((file) => file instanceof Blob))
      return fail('Missing receipt')
    return ok(
      'DOC-' +
        files.length +
        ' · ' +
        files.reduce<number>((sum, file) => sum + (file as Blob).size, 0) +
        ' B',
    )
  }
  if (id === 'booking') {
    let data
    try {
      data = JSON.parse(String(body))
    } catch {
      return fail('Invalid JSON')
    }
    const { trip, budget, approval } = data ?? {}
    if (
      !trip?.destination ||
      !Number.isFinite(budget?.total) ||
      !approval?.reviewers?.length
    )
      return fail('Incomplete booking')
    if (budget.total === 999) return fail('No seats available', 409)
    return Response.json({
      booking: {
        reference:
          'TRV-' + String(trip.destination).toUpperCase() + '-' + budget.total,
        status: 'confirmed',
        balance: budget.balance,
        services: trip.services,
      },
    })
  }
  if (id === 'ticket') {
    const ticket = new DOMParser().parseFromString(
      String(body),
      'application/xml',
    ).documentElement
    const ref = ticket.getAttribute('booking')
    return ticket.tagName === 'ticket' && ref
      ? ok('TKT-' + ref)
      : fail('Missing booking')
  }
  if (id === 'ledger') {
    const [booking, ticket] = new URLSearchParams(String(body)).getAll(
      'reference',
    )
    return booking && ticket === 'TKT-' + booking
      ? ok('EXP-' + booking)
      : fail('Unmatched ticket')
  }
  return id === 'notice' && typeof body === 'string' && body.trim()
    ? ok(body)
    : fail('Missing notice')
}
