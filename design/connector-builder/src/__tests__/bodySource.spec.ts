import { expect, test } from 'vitest'
import { parseBody, printBody } from '../bodySource'
import { mount, flushPromises } from '@vue/test-utils'
import { BodyCode } from '../BodyCode'
import type { ConnectorBody } from '@formivue/connectors'

const fields = new Set(['trip.city', 'budget', 'lines'])
test('preserves escaped literal delimiters, numbers, field types and nested data', () => {
  const body: ConnectorBody = {
    kind: 'json',
    value: {
      kind: 'array',
      items: [
        { kind: 'field', path: 'trip.city' },
        ...[
          '{{trip.city}}',
          '\\{{budget}}',
          '{{',
          'line\n2',
          'prefix {{budget}}',
          null,
          true,
          0,
          1e-10,
        ].map((value) => ({ kind: 'literal' as const, value })),
        {
          kind: 'object',
          properties: { '{{key}}': { kind: 'field', path: 'lines' } },
        },
      ],
    },
  }
  expect(parseBody(printBody(body), fields)).toEqual(body)
  expect(parseBody('1.230e-2', fields).value).toEqual({
    kind: 'literal',
    value: 0.0123,
  })
})
test.each([
  '',
  '[] false',
  '[0,]',
  '/* comment */{}',
  '{"x":1,"\\u0078":2}',
  '{"__proto__":{}}',
  '{"one":{"constructor":1}}',
  '"{{missing}}"',
  '"{{budget + 1}}"',
  '"{{budget"',
  '1e500',
  '1e-400',
  '9007199254740993',
  '0.10000000000000001',
  '['.repeat(33) + '0' + ']'.repeat(33),
])('rejects unsafe or lossy source %s', (source) => {
  expect(() => parseBody(source, fields)).toThrow()
})
test('keeps the plain editor when the optional loader fails', async () => {
  const view = mount(BodyCode, {
    props: {
      source: '{"a":',
      fields: [],
      onEdit: () => {},
      onFormat: () => {},
      loadMonaco: async () => {
        throw new Error('offline')
      },
    },
  })
  await view.get('[aria-pressed]').trigger('click')
  await flushPromises()
  expect(view.get('textarea').element.value).toBe('{"a":')
  expect(view.get('[role=status]').text()).toContain('unavailable')
})

test('round-trips scoped fields, directives and escaped JSON keys', () => {
  const source = JSON.stringify({
    $$map: 'literal',
    $$$if: false,
    items: {
      $map: [
        '{{lines}}',
        {
          total: { $formula: ['multiply', '{{@.qty}}', '{{budget}}'] },
          detail: { $if: ['ne', '{{@.detail}}', null, '{{@.detail}}', '—'] },
        },
      ],
    },
  })
  const body = parseBody(source, fields)
  expect(parseBody(printBody(body), fields)).toEqual(body)
  expect(JSON.parse(printBody(body))).toEqual(JSON.parse(source))
})

test('round-trips scoped workflow fields and only accepts declared variables', () => {
  const paths = new Set(['$context.requester', '$steps.step-1.value'])
  const body = parseBody(
    '["{{$context.requester}}","{{$steps.step-1.value}}"]',
    paths,
  )
  expect(parseBody(printBody(body), paths)).toEqual(body)
  expect(() => parseBody('"{{$steps.future.value}}"', paths)).toThrow()
})
