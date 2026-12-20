import { expect, test } from 'vitest'
import {
  ActionDocumentError,
  parseActionDocument,
  type ActionDocument,
} from '../'

const validate = { id: 'check', type: 'form.validate' } as const
const click = (...steps: unknown[]) => ({
  version: 1,
  events: { click: steps },
})
const request: ActionDocument = {
  version: 1,
  policy: 'drop',
  events: {
    click: [
      validate,
      {
        id: 'budget',
        type: 'connector.run',
        connector: 'travel-budget',
        input: { total: { kind: 'ref', scope: 'field', path: 'travelTotal' } },
      },
      {
        id: 'decision',
        type: 'condition',
        when: { kind: 'literal', value: true },
        then: [
          { id: 'confirm', type: 'ui.confirm', message: 'Envoyer ?' },
          { id: 'approve', type: 'workflow.approve', step: 'manager-review' },
          { id: 'notify', type: 'host.emit', event: 'travel.submitted' },
        ],
        else: [{ id: 'end', type: 'stop' }],
      },
    ],
    change: [
      {
        id: 'recompute',
        type: 'reaction.run',
        field: 'lines.0.total',
        reaction: 'calculate-travel-cost',
      },
      { id: 'eligibility', type: 'rules.evaluate', rule: 'travel-eligibility' },
    ],
  },
}

test('reads detached data without resolving business resources', () => {
  const result = parseActionDocument(request)
  expect(JSON.parse(JSON.stringify(result))).toEqual(request)
  expect(result.events.click).not.toBe(request.events.click)
})

test.each([
  [{ version: 2, events: {} }, '/version'],
  [{ ...click(validate), policy: 'repeat' }, '/policy'],
  [{ ...click(validate), events: { mount: [validate] } }, '/events/mount'],
  [click(), '/events/click'],
  [click({ ...validate, type: 'form.eval' }), '/events/click/0/type'],
  [click({ ...validate, run: 'js' }), '/events/click/0/run'],
  [
    click({ ...validate, type: 'connector.run', connector: 'a', headers: {} }),
    '/events/click/0/headers',
  ],
  [click({ ...validate, type: 'workflow.approve' }), '/events/click/0/step'],
  [
    click({ ...validate, type: 'field.reset', field: 'a.__proto__.b' }),
    '/events/click/0/field',
  ],
  [
    click({
      ...validate,
      type: 'condition',
      when: { kind: 'literal', value: 1 },
      then: [validate],
    }),
    '/events/click/0/when',
  ],
  [
    click({ ...validate, type: 'sequence', steps: [validate] }),
    '/events/click/0/steps/0/id',
  ],
  [
    click({
      ...validate,
      type: 'host.call',
      handler: 'app.save',
      input: { id: { kind: 'eval' } },
    }),
    '/events/click/0/input/id',
  ],
  [
    click({ ...validate, type: 'ui.confirm', message: '{{ malicious() }}' }),
    '/events/click/0/message',
  ],
  [click({ ...validate, type: 'try', steps: [validate] }), '/events/click/0'],
  [click({ ...validate, 'x/y~': true }), '/events/click/0/x~1y~0'],
] as const)('rejects invalid metadata at %s', (input, path) => {
  expect(() => parseActionDocument(input)).toThrow(
    expect.objectContaining({ path }),
  )
})

test('bounds nested and wide sequences', () => {
  let doc = click(validate)
  for (let i = 0; i < 8; i++)
    doc = click({ id: 's' + i, type: 'sequence', steps: doc.events.click })
  for (const value of [
    doc,
    click(
      ...Array.from({ length: 101 }, (_, i) => ({ ...validate, id: 's' + i })),
    ),
  ])
    expect(() => parseActionDocument(value)).toThrow(
      expect.objectContaining({ code: 'limit' }),
    )
})

test('rejects non JSON data and accessors without invoking them', () => {
  const cycle: unknown[] = []
  cycle.push(cycle)
  let read = false
  for (const item of [
    cycle,
    new Date(),
    NaN,
    undefined,
    () => {},
    JSON.parse('{"__proto__":{}}'),
    {
      get type() {
        read = true
        return 'stop'
      },
    },
  ])
    expect(() => parseActionDocument(click(item))).toThrow(ActionDocumentError)
  expect(read).toBe(false)
})
