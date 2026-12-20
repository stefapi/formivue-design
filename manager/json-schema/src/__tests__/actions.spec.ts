import { expect, test, vi } from 'vitest'
import { Schema, ActionDocumentError, type ActionDocument } from '../'

test('keeps x-actions as inert UI metadata across schema compilation and JSON', () => {
  const actions: ActionDocument = {
    version: 1,
    events: { click: [{ id: 'send', type: 'host.call', handler: 'save' }] },
  }
  const schema = new Schema({
    type: 'void',
    'x-component': 'Button',
    'x-actions': actions,
  })
  const save = vi.fn()
  expect(
    JSON.parse(JSON.stringify(schema.compile({ save })))['x-actions'],
  ).toEqual(actions)
  expect(schema.toFieldProps().reactions).toHaveLength(1)
  expect(save).not.toHaveBeenCalled()
  expect(
    () => new Schema({ 'x-actions': JSON.parse('{"version":2}') }),
  ).toThrow(ActionDocumentError)
})
