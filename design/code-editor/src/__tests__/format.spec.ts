import { expect, test } from 'vitest'
import { format } from '../components/MonacoInput/format'

test('formats TypeScript with the bundled Prettier plugins and JSON locally', async () => {
  expect(await format('typescript', 'const n:number=2')).toBe(
    'const n: number = 2\n',
  )
  expect(await format('json', '{"n":2}')).toBe('{\n  "n": 2\n}')
  expect(await format('javascript.expression', 'n+1')).toBe('n+1')
})
