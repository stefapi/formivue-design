import {
  createExtensionRegistry,
  type FormivueExtension,
} from '@formivue-design/formivue-transformer'
import { expect, test } from 'vitest'

const meter: FormivueExtension = {
  id: 'meter',
  materials: { Meter: 'runtime' },
  components: { Meter: 'canvas' },
  settings: { Unit: 'editor' },
  palette: [{ title: 'Measures', sources: [] }],
  sections: [{ id: 'units' }],
  documentContracts: [
    {
      name: 'meter',
      components: { Meter: { kind: 'field', types: ['number'] } },
    },
  ],
}

test('registries preserve host order, references and session isolation', () => {
  const registry = createExtensionRegistry([
    meter,
    { id: 'extra', sections: [{ id: 'limits' }] },
  ])
  expect(registry.materials.Meter).toBe('runtime')
  expect(registry.components.Meter).toBe('canvas')
  expect(registry.settings.Unit).toBe('editor')
  expect(registry.sections.map((section) => section.id)).toEqual([
    'units',
    'limits',
  ])
  expect(registry.palette[0].sources).not.toBe(meter.palette?.[0].sources)
  expect(registry.documentContracts.resolve('Meter')?.types).toEqual(['number'])
  expect(registry.documentContracts.resolve('Input')).toBeDefined()
  expect(
    createExtensionRegistry().documentContracts.resolve('Meter'),
  ).toBeUndefined()
})

test.each([
  'materials',
  'components',
  'settings',
  'sections',
  'documentContracts',
] as const)('rejects duplicate %s', (key) => {
  expect(() =>
    createExtensionRegistry([meter, { id: 'extra', [key]: meter[key] }]),
  ).toThrow()
})

test('requires a unique nonempty extension id', () => {
  expect(() => createExtensionRegistry([meter, meter])).toThrow(
    /duplicate extension/,
  )
  expect(() => createExtensionRegistry([{ id: ' ' }])).toThrow(/Invalid/)
})
