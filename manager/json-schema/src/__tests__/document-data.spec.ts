import { createDataDocument } from '../document-state'
import { compileDataValidator } from '../document-data'
import { expect, test } from 'vitest'

test('validates tuple evaluation, remote dynamic anchors and the format profile', () => {
  const validate = compileDataValidator({
    type: 'array',
    prefixItems: [{ type: 'string' }],
    contains: { type: 'integer' },
    unevaluatedItems: false,
  })
  expect(validate(['start', 4])).toEqual([])
  expect(validate(['start', 4, 'extra'])).toEqual([
    expect.objectContaining({ path: '/2' }),
  ])
  const remote = compileDataValidator(
    { $dynamicRef: 'https://example.test/row#number' },
    {
      resources: {
        'https://example.test/row': {
          $dynamicAnchor: 'number',
          type: 'number',
        },
      },
    },
  )
  expect(remote(0)).toEqual([])
  expect(remote('0')).not.toEqual([])
  expect(compileDataValidator({ format: 'date' })('invalid')).not.toEqual([])
  expect(
    compileDataValidator({ format: 'date' }, { format: 'annotate' })('invalid'),
  ).toEqual([])
  expect(compileDataValidator({ multipleOf: 1e-8 })(1.5e-8)).not.toEqual([])
  expect(compileDataValidator({ multipleOf: 1e-8 })(3e-8)).toEqual([])
})

test('reset restores the latest document revision and retains keyed fields across row moves', async () => {
  const data = {
    lines: [
      { id: 'a', price: 1 },
      { id: 'b', price: 2 },
    ],
  }
  const session = createDataDocument({
    schema: { type: 'object' },
    data,
    rowKeys: [{ path: ['lines'], key: 'id' }],
  })
  const { form } = session
  try {
    const rows = form.createArrayField({ name: 'lines' })
    const first = form.createField({ basePath: 'lines.0', name: 'price' })
    const second = form.createField({ basePath: 'lines.1', name: 'price' })
    session.replaceData({
      lines: [
        { id: 'a', price: 3 },
        { id: 'b', price: 4 },
      ],
    })
    await rows.move(1, 0)
    await first.onInput(25)
    await form.reset()
    expect(form.query('lines.0.price').take()).toBe(first)
    expect(form.query('lines.1.price').take()).toBe(second)
    expect(first.modified).toBe(false)
    expect(session.exportData()).toEqual({
      lines: [
        { id: 'a', price: 3 },
        { id: 'b', price: 4 },
      ],
    })
    await form.reset('*', { forceClear: true })
    expect(rows.value).toEqual([])
  } finally {
    session.dispose()
  }
})
