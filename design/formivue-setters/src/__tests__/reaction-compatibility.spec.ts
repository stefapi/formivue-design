import { expect, test } from 'vitest'
import { inspectReactionCompatibility } from '../index'
import { openReactionDraft } from '../components/ReactionsSetter/compatibility'

test('creates a new draft and accepts incomplete legacy rows without executing code', () => {
  expect(inspectReactionCompatibility(undefined)).toEqual({
    mode: 'editable',
    partial: false,
  })
  expect(
    inspectReactionCompatibility({
      dependencies: [{}],
      fulfill: { run: 'throw new Error()' },
    }),
  ).toEqual({ mode: 'editable', partial: false })
  expect(
    inspectReactionCompatibility({ dependencies: [{ source: 'price' }] }),
  ).toEqual({ mode: 'preserve', reason: 'dependencies' })
})

test('editing a relative dependency and removing an expression preserves all unowned keys', () => {
  const value = {
    dependencies: [
      { name: 'price', source: '.price' },
      { name: 'qty', source: '..[].qty' },
    ],
    when: '{{$deps.qty > 0}}',
    otherwise: { state: { value: 0 } },
    effects: ['onFieldInit'],
    fulfill: {
      schema: { 'x-component-props': { precision: 2 } },
      state: { title: '{{"Total"}}', value: '{{$deps.price * $deps.qty}}' },
    },
    vendor: { enabled: false },
  }
  const original = JSON.parse(JSON.stringify(value))
  const session = openReactionDraft(value)
  if (session.mode !== 'editable') throw new Error('Expected editable reaction')
  expect(session.draft).not.toHaveProperty('otherwise')
  expect(session.draft.fulfill).not.toHaveProperty('schema')
  session.draft.dependencies[0].source = '.unitPrice'
  delete session.draft.fulfill.state.title
  const result = session.commit(session.draft)
  expect(value).toEqual(original)
  original.dependencies[0].source = '.unitPrice'
  delete original.fulfill.state.title
  expect(result).toEqual(original)
})

test('does not inject an empty dependency into an advanced reaction', () => {
  const value = {
    target: 'name',
    fulfill: { schema: { title: 'Name' } },
    when: false,
  }
  const session = openReactionDraft(value)
  if (session.mode !== 'editable') throw new Error('Expected editable reaction')
  expect(
    session.commit({ dependencies: [{ property: 'value', type: 'any' }] }),
  ).toEqual(value)
})
