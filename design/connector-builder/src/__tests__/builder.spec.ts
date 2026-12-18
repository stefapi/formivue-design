import { mount } from '@vue/test-utils'
import { h, ref, defineComponent } from 'vue'
import { expect, test } from 'vitest'
import type { ConnectorDocument } from '@formivue/connectors'
import { ConnectorBuilder, validConnectorDraft } from '../index'
test('edits an independent data source, query binding and response mapping', async () => {
  const model = ref<ConnectorDocument>({ version: '1.0', connectors: [] })
  const fields = [
    { path: 'city', options: true },
    { path: 'country', options: false },
  ]
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(ConnectorBuilder, {
          fields,
          locale: 'fr',
          modelValue: model.value,
          'onUpdate:modelValue': (doc: ConnectorDocument) => {
            model.value = doc
          },
        }),
    }),
  )
  const click = (name: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === name)
      .trigger('click')
  const get = (name: string) =>
    view
      .findAll('label')
      .find((l) => l.element.firstChild.textContent === name)
      .get('input,select')
  await click('Ajouter un connecteur')
  expect(validConnectorDraft(model.value, fields)).toBe(false)
  await get('URL').setValue('/api/cities')
  await click('Ajouter un paramètre')
  await get('Paramètre').setValue('country')
  await get('Source').setValue('field')
  await get('Champ du formulaire').setValue('country')
  await get('Résultat').setValue('options')
  expect(get('Champ cible').text()).not.toContain('country')
  await get('Champ cible').setValue('city')
  await get('Chemin du libellé').setValue('name')
  await get('Chemin de la valeur').setValue('id')
  expect(validConnectorDraft(model.value, fields)).toBe(true)
  expect(model.value.connectors[0]).toMatchObject({
    parameters: [{ name: 'country', field: 'country' }],
    output: { kind: 'options', field: 'city', label: 'name', value: 'id' },
  })
  await click('Supprimer')
  expect(model.value.connectors).toHaveLength(0)
  view.unmount()
})
