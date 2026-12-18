// @vitest-environment jsdom
/**
 * Critère M3 complet : un formulaire vee-validate + zod existant,
 * réimplémenté avec @formivue/core — SANS RÉÉCRIRE le schéma zod.
 * Le même fichier de schéma alimente les deux moteurs.
 */
import { describe, test, expect } from 'vitest'
import { z } from 'zod'
import { validate } from 'vee-validate'
import { createForm } from '@formivue/core'
import { zodValidator } from '@formivue/validator/zod'

// ---------------------------------------------------------------
// LE schéma zod (fichier unique, partagé par les deux moteurs)
// ---------------------------------------------------------------
const bailSchema = z.object({
  loyer: z
    .number({ error: 'Le loyer doit être un nombre' })
    .positive('Le loyer doit être positif'),
  charges: z.number().min(0, 'Les charges doivent être positives'),
  caution: z.number().min(0, 'La caution doit être positive'),
})

describe('M3 — coexistence vee-validate / formivue sur le même schéma zod', () => {
  test('vee-validate utilise le même schéma Zod 4', async () => {
    const rule = (value: unknown) => {
      const result = bailSchema.safeParse(value)
      return result.success || result.error.issues[0].message
    }
    const input = { loyer: -100, charges: 0, caution: 0 }
    const bad = await validate(input, rule)
    expect(bad.errors).toEqual(['Le loyer doit être positif'])
    const good = await validate({ ...input, loyer: 850 }, rule)
    expect(good.valid).toBe(true)
  })

  test('moteur formivue (nouveau) — mêmes règles, zéro réécriture', async () => {
    const form = createForm()
    const loyer = form.createField({
      name: 'loyer',
      validator: zodValidator(bailSchema.shape.loyer),
    })
    await loyer.setValue(-100)
    // convention formivue: form.validate() rejette form.errors si invalide
    await expect(form.validate()).rejects.toBeTruthy()
    expect(oyerErrors(loyer)).toContain('Le loyer doit être positif')

    await loyer.setValue(850)
    await form.validate() // ne rejette pas si valide
    expect(oyerErrors(loyer)).toEqual([])
  })

  test('les champs obligatoires formivue + zod se composent', async () => {
    const form = createForm()
    const charges = form.createField({
      name: 'charges',
      required: true,
      validator: zodValidator(bailSchema.shape.charges),
    })
    await charges.setValue(-20)
    await expect(form.validate()).rejects.toBeTruthy()
    expect(oyerErrors(charges)).toContain('Les charges doivent être positives')
  })
})

function oyerErrors(field: any): string[] {
  return (field.selfErrors ?? []).filter(Boolean)
}
