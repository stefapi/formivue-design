import { expect, test, vi } from 'vitest'
import { createConnectorReader, resolveConnectorBody } from '../index'

test('keeps form reads separate from host data and mapped lists across body formats', () => {
  const form = vi.fn(() => 42)
  const read = createConnectorReader(form, {
    context: { tenant: { name: 'A&B' } },
    steps: { load: { status: 'success', value: [{ label: 'No', value: 0 }] } },
  })
  expect(
    resolveConnectorBody(
      { kind: 'xml', template: '<name>{{$context.tenant.name}}</name>' },
      read,
    ),
  ).toBe('<name>A&amp;B</name>')
  expect(
    resolveConnectorBody(
      {
        kind: 'json',
        value: {
          kind: 'map',
          source: { kind: 'field', path: '$steps.load.value' },
          template: { kind: 'row', path: 'value' },
        },
      },
      read,
    ),
  ).toEqual([0])
  const parts = [
    { kind: 'field' as const, name: 'result', path: '$steps.load.status' },
  ]
  expect(resolveConnectorBody({ kind: 'urlencoded', parts }, read)).toBe(
    'result=success',
  )
  expect(
    (resolveConnectorBody({ kind: 'multipart', parts }, read) as FormData).get(
      'result',
    ),
  ).toBe('success')
  for (const key of [
    '$context.constructor',
    '$context.tenant.toString',
    '$steps.load.raw',
    '$steps.missing.value',
    '$steps.load.value.__proto__',
    '$headers.token',
  ])
    expect(() => read(key)).toThrow()
  expect(form).not.toHaveBeenCalled()
  expect(read('amount')).toBe(42)
})
