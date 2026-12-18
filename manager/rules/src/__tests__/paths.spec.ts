import { test, expect } from 'vitest'
import { mapRulePaths, remapRulePath, type RuleDocument } from '../index'

test('rewrites nested paths simultaneously without changing literals or lookalike names', () => {
  const doc: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'client',
        name: 'client',
        enabled: false,
        priority: 3,
        when: {
          not: {
            any: [
              {
                all: [
                  {
                    field: 'client.code',
                    operator: 'eq',
                    value: 'client.code',
                  },
                  { field: 'clientId', operator: 'empty', value: null },
                ],
              },
            ],
          },
        },
        then: [{ action: 'setValue', target: 'client.city', value: 'client' }],
        else: [{ action: 'setRequired', target: 'billing.city', value: false }],
      },
    ],
  }
  const paths = new Map([
    ['client', 'billing'],
    ['billing', 'client'],
    ['client.code', 'contact.reference'],
  ])
  const next = mapRulePaths(doc, (path) => remapRulePath(path, paths))
  expect(next.rules[0]).toEqual({
    ...doc.rules[0],
    when: {
      not: {
        any: [
          {
            all: [
              {
                field: 'contact.reference',
                operator: 'eq',
                value: 'client.code',
              },
              { field: 'clientId', operator: 'empty', value: null },
            ],
          },
        ],
      },
    },
    then: [{ action: 'setValue', target: 'billing.city', value: 'client' }],
    else: [{ action: 'setRequired', target: 'client.city', value: false }],
  })
  expect(doc.rules[0].then[0].target).toBe('client.city')
  expect(mapRulePaths(doc, (path) => path)).toBe(doc)
  expect(() => mapRulePaths(doc, () => 'bad.*')).toThrow()
})
