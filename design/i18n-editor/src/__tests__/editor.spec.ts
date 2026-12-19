import { afterEach, expect, test, vi } from 'vitest'
import { DOMWrapper, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import {
  createTranslationDraft,
  QuickTranslationEditor,
} from '@formivue-design/i18n-editor'
import {
  compileFormDocuments,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'

const options = {
  i18n: {
    locales: ['fr', 'en-GB', 'es'],
    defaultLocale: 'fr',
    fallbackLocale: 'es',
  },
}
function target() {
  return {
    kind: 'model',
    property: 'title',
    node: {
      title: 'Ville',
      type: 'string',
      'x-i18n': {
        'en-GB': { title: 'Town', description: 'City name' },
        it: { title: 'Città' },
      },
    },
  } satisfies TranslationTarget
}

test('keeps edits local, including text hidden temporarily, and resets all languages', () => {
  const owner = target()
  const draft = createTranslationDraft(owner, options)
  expect(draft.source).toBe('Ville')
  expect(draft.dirty.value).toBe(false)
  expect(draft.rows.map((row) => row.locale)).toEqual(options.i18n.locales)
  draft.setText('en-GB', 'City')
  draft.setMode('en-GB', 'hide')
  draft.setMode('en-GB', 'override')
  expect(draft.rows[1].text).toBe('City')
  draft.setText('es', 'Ciudad')
  expect(draft.canApply.value).toBe(true)
  expect(owner).toEqual(target())
  draft.reset()
  expect(draft.dirty.value).toBe(false)
  expect(draft.rows[1].text).toBe('Town')
  expect(draft.rows[2].mode).toBe('inherit')
  expect(() => draft.setMode('it', 'hide')).toThrow('Unknown')
})

test('applies only the edited keys and compiles a localized form', () => {
  const owner = target()
  const draft = createTranslationDraft(owner, options)
  draft.setMode('en-GB', 'inherit')
  draft.setMode('fr', 'hide')
  draft.setText('es', 'Ciudad')
  owner.node['x-i18n']['en-GB'].description = 'Revised'
  const city = draft.apply()
  expect(city['x-i18n']).toEqual({
    fr: { title: '' },
    'en-GB': { description: 'Revised' },
    es: { title: 'Ciudad' },
    it: { title: 'Città' },
  })
  const title = (locale: string) =>
    compileFormDocuments(
      {
        dataSchema: { type: 'object', properties: { city } },
        ui: {
          version: 1,
          ...options,
          nodes: [
            {
              kind: 'field',
              component: 'Input',
              key: 'city',
              id: 'city',
              bind: '/city',
            },
          ],
        },
      },
      { locale },
    ).schema.properties.city.title
  expect(title('fr')).toBe('')
  expect(title('en-GB')).toBe('Ciudad')
})

test('rejects stale drafts and edits to controlled values', () => {
  const owner = target()
  const draft = createTranslationDraft(owner, options)
  draft.setText('fr', 'Localité')
  expect(() => draft.apply(target())).toThrow('target changed')
  owner.node['x-i18n']['en-GB'].title = 'Other'
  expect(() => draft.apply()).toThrow('target changed')
  const locked = createTranslationDraft(owner, {
    ...options,
    controlledBy: 'connector',
  })
  locked.setText('fr', 'Other')
  expect(locked.dirty.value).toBe(false)
  expect(() => locked.apply()).toThrow()
})

test('targets option labels and column titles without touching identifiers', () => {
  for (const item of [
    {
      kind: 'column',
      property: 'title',
      node: { key: 'amount', title: 'Montant' },
    },
    { kind: 'option', property: 'label', node: { value: 1, label: 'Montant' } },
  ] as const) {
    const draft = createTranslationDraft(item, options)
    draft.setText('en-GB', 'Amount')
    expect(draft.apply()).toEqual({
      ...item.node,
      'x-i18n': { 'en-GB': { [item.property]: 'Amount' } },
    })
  }
})

const mounted: Array<() => void> = []
afterEach(() => {
  mounted.splice(0).forEach((dispose) => dispose())
  document.body.innerHTML = ''
})
function quick(multiline = false) {
  const node = {
    id: 'city',
    key: 'city',
    kind: 'field' as const,
    props: { placeholder: 'Votre ville' },
  }
  const view = mount(QuickTranslationEditor, {
    attachTo: document.body,
    props: {
      target: { kind: 'ui', property: 'props.placeholder', node },
      options,
      language: 'fr-FR',
      label: 'Indication',
      multiline,
    },
  })
  mounted.push(() => view.unmount())
  async function open() {
    await view.get('button').trigger('click')
    await vi.waitFor(() =>
      expect(document.querySelector('[role=dialog] select')).toBeTruthy(),
    )
    return new DOMWrapper(document.querySelector('[role=dialog]')!)
  }
  return { view, open, node }
}

test('lazy multilingual dialog validates and commits with the keyboard in one event', async () => {
  const { view, open, node } = quick(true)
  expect(document.querySelector('[role=dialog]')).toBeNull()
  const dialog = await open()
  expect(dialog.text()).toContain('Votre ville')
  const fields = dialog.findAll('textarea')
  expect(fields.map((f) => f.attributes('lang'))).toEqual(['fr', 'en-GB', 'es'])
  await fields[1].setValue('Your city\nOptional')
  await fields[2].setValue('{{expr}}')
  expect(dialog.get('[role=alert]').text()).toContain('expressions')
  await fields[2].trigger('keydown', { key: 'Enter', ctrlKey: true })
  expect(view.emitted('apply')).toBeUndefined()
  await fields[2].setValue('')
  expect(dialog.get('[role=alert]').text()).toContain('Hériter')
  await dialog.findAll('select')[2].setValue('hide')
  expect(fields[2].attributes('disabled')).toBeDefined()
  await fields[1].trigger('keydown', { key: 'Enter', ctrlKey: true })
  expect(view.emitted('apply')).toEqual([
    [
      {
        ...node,
        'x-i18n': {
          'en-GB': { props: { placeholder: 'Your city\nOptional' } },
          es: { props: { placeholder: '' } },
        },
      },
    ],
  ])
  expect(node).not.toHaveProperty('x-i18n')
  expect(view.emitted('cancel')).toBeUndefined()
  await nextTick()
  expect(document.activeElement).toBe(view.get('button').element)
})

test('reset and escape discard local changes, reopening starts clean', async () => {
  const { view, open } = quick()
  const dialog = await open()
  const input = dialog.get<HTMLInputElement>('input')
  await input.setValue('Modifié')
  await dialog
    .findAll('button')
    .find((b) => b.text() === 'Réinitialiser')!
    .trigger('click')
  expect(input.element.value).toBe('')
  await input.setValue('Encore')
  await input.trigger('keydown', { key: 'Escape' })
  await vi.waitFor(() => expect(view.emitted('cancel')).toHaveLength(1))
  const again = await open()
  expect(again.get<HTMLInputElement>('input').element.value).toBe('')
  await again
    .findAll('button')
    .find((b) => b.text() === 'Annuler')!
    .trigger('click')
  expect(view.emitted('cancel')).toHaveLength(2)
  expect(view.emitted('apply')).toBeUndefined()
})

test('disabled for unconfigured forms and externally controlled properties', async () => {
  const { view } = quick()
  await view.setProps({ options: {} })
  expect(view.get('button').attributes('disabled')).toBeDefined()
  await view.setProps({ options: { ...options, controlledBy: 'reaction' } })
  expect(view.get('button').attributes('disabled')).toBeDefined()
})

test('dialog exposes accessible labels and feedback', async () => {
  const { open } = quick()
  const dialog = await open()
  await dialog.get('input').setValue('{{invalid}}')
  const { default: axe } = await import('axe-core')
  const result = await axe.run(document.body)
  expect(result.violations.map((v) => v.id)).toEqual([])
})

test('keyboard focus skips hidden translations and a replaced owner cannot receive the draft', async () => {
  const { view, open, node } = quick()
  const dialog = await open()
  const fields = dialog.findAll('input')
  expect(document.activeElement).toBe(fields[0].element)
  await dialog.findAll('select')[1].setValue('hide')
  await fields[0].trigger('keydown', { key: 'Enter' })
  expect(document.activeElement).toBe(fields[2].element)
  await fields[2].trigger('keydown', { key: 'Enter', shiftKey: true })
  expect(document.activeElement).toBe(fields[0].element)
  await fields[0].setValue('Ma ville')
  await view.setProps({
    target: {
      kind: 'ui',
      property: 'props.placeholder',
      node: { ...node, id: 'other' },
    },
  })
  await dialog
    .findAll('button')
    .find((b) => b.text() === 'Appliquer')!
    .trigger('click')
  expect(dialog.get('[role=alert]').text()).toContain('changé')
  expect(view.emitted('apply')).toBeUndefined()
  expect(fields[0].element.value).toBe('Ma ville')
})
