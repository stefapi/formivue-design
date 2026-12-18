import { expect, it } from 'vitest'
import { chartExtension as all } from '@formivue-design/charts-designer'
import {
  chartFamily as classic,
  createChartExtension,
} from '@formivue-design/charts-designer/classic'
import { chartFamily as network } from '@formivue-design/charts-designer/network'
import { chartFamily as maps } from '@formivue-design/charts-designer/maps'

it('registers only selected chart families with one mapping section', () => {
  for (const families of [
    [classic],
    [network],
    [maps],
    [classic, network],
    [classic, maps],
    [classic, network, maps],
  ]) {
    const extension = createChartExtension(...families)
    const keys = families
      .flatMap((family) => Object.keys(family.components))
      .sort()
    expect(Object.keys(extension.materials ?? {}).sort()).toEqual(keys)
    expect(
      Object.keys(extension.documentContracts?.[0].components ?? {}).sort(),
    ).toEqual(keys)
    expect(extension.sections).toHaveLength(1)
    expect(extension.palette?.flatMap((group) => group.sources)).toHaveLength(
      keys.length,
    )
    for (const key of keys) {
      expect(extension.materials?.[key]).toBeTruthy()
      expect(extension.materials?.[key]).toBe(all.materials?.[key])
      expect(extension.documentContracts?.[0].components[key]).toBeTruthy()
    }
  }
  expect(
    [classic, network, maps].map((f) => Object.keys(f.components).length),
  ).toEqual([16, 1, 3])
  expect(() => createChartExtension(network, network)).toThrow(/NetworkGraph/)
})
