import { expect, test } from 'vitest'
import { z } from 'zod'
import * as mini from 'zod/mini'
import { zodValidator } from '../zod'

test('Zod and Zod Mini return the same field feedback', async () => {
  for (const schema of [
    z.string().min(2, 'Too short'),
    mini.string().check(mini.minLength(2, 'Too short')),
  ]) {
    const validate = zodValidator(schema)
    expect(await validate('a')).toEqual({ type: 'error', message: 'Too short' })
    expect(await validate('ab')).toBeNull()
  }
})
