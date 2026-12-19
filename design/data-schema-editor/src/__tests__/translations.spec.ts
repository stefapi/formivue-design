import { DataSchemaEditor } from '@formivue-design/data-schema-editor'
import type { FormDocuments } from '@formivue-design/formivue-transformer'
import { DOMWrapper, mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'

const i18n = {
  locales: ['fr', 'en-GB'],
  defaultLocale: 'fr',
  fallbackLocale: 'en-GB',
}
const city = {
  type: 'string',
  title: 'Ville',
  'x-i18n': { fr: { title: 'Ville' }, it: { title: 'Città' } },
}
function editor(modelValue: FormDocuments['dataSchema']) {
  const view = mount(DataSchemaEditor, {
    attachTo: document.body,
    props: {
      builder: true,
      searchable: true,
      locale: 'en',
      i18n,
      modelValue,
      'onUpdate:modelValue': (value: FormDocuments['dataSchema']) =>
        view.setProps({ modelValue: value }),
    },
  })
  return view
}

test('tracks local texts by locale through objects and array items and intersects with search', async () => {
  const view = editor({
    type: 'object',
    properties: {
      orders: {
        type: 'array',
        items: { type: 'object', properties: { 'a/b~': city } },
      },
      code: {
        type: 'string',
        title: 'Code',
        'x-i18n': { fr: { title: 'Code' }, 'en-GB': { title: '' } },
      },
      note: { type: 'string', description: 'Note' },
      free: true,
    },
  })
  try {
    const tree = () => view.get('[role=tree]').text()
    expect(view.findAll('[data-translation-state=complete]')).toHaveLength(1)
    const filter = view.get('[aria-label="Missing translations"]')
    await filter.setValue('en-GB')
    expect(tree()).toContain('orders')
    expect(tree()).toContain('a/b~')
    expect(tree()).not.toContain('code')
    expect(tree()).not.toContain('free')
    expect(view.findAll('[data-translation-state=incomplete]')).toHaveLength(2)
    const search = view.get('input[type=search]')
    await search.setValue('note')
    expect(tree()).not.toContain('orders')
    expect(tree()).toContain('note')
    await search.setValue('')
    await filter.setValue('fr')
    expect(tree()).not.toContain('a/b~')
    await filter.setValue('*')
    expect(tree()).toContain('a/b~')
    await view.setProps({ i18n: { locales: ['fr'], defaultLocale: 'fr' } })
    expect(view.find('[data-translation-state]').exists()).toBe(false)
    expect(view.find('[aria-label="Missing translations"]').exists()).toBe(
      false,
    )
    expect(view.find('[aria-label^="Translations ·"]').exists()).toBe(false)
    expect(tree()).toContain('code')
  } finally {
    view.unmount()
  }
})

test('edits the selected schema from Translations and General without touching inactive languages', async () => {
  const view = editor({ type: 'object', properties: { 'a/b~': city } })
  const body = new DOMWrapper(document.body)
  try {
    await view
      .findAll('[role=treeitem]')
      .find((el) => el.text().includes('a/b~'))!
      .trigger('click')
    await view.get('[aria-label="Translations · a/b~"]').trigger('click')
    const drawer = body.get('[role=dialog]')
    expect(drawer.get('[data-translation-property=title]').text()).toContain(
      'Inherit',
    )
    await vi.waitFor(() =>
      expect(drawer.find('[aria-label="Translate · Title"]').exists()).toBe(
        true,
      ),
    )
    await drawer.get('[aria-label="Translate · Title"]').trigger('click')
    const input = await vi.waitFor(() => body.get('input[lang="en-GB"]'))
    await input.setValue('City')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await input.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await vi.waitFor(() =>
      expect(view.emitted('update:modelValue')).toHaveLength(1),
    )
    expect(view.props('modelValue').properties['a/b~']).toEqual({
      ...city,
      'x-i18n': { ...city['x-i18n'], 'en-GB': { title: 'City' } },
    })
    expect(view.get('[data-translation-state=complete]').text()).toContain(
      '2/2',
    )
    expect(drawer.get('[data-translation-property=title]').text()).toContain(
      'City',
    )
    await drawer
      .findAll('[role=tab]')
      .find((el) => el.text() === 'General')!
      .trigger('keydown', { key: 'Enter' })
    const quick = await vi.waitFor(() =>
      drawer.get('[aria-label="Translate · Description"]'),
    )
    await quick.trigger('click')
    const description = await vi.waitFor(() => body.get('textarea[lang=fr]'))
    await description.setValue('Lieu\nde résidence')
    await description.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await vi.waitFor(() =>
      expect(view.emitted('update:modelValue')).toHaveLength(2),
    )
    expect(view.props('modelValue').properties['a/b~']['x-i18n'].fr).toEqual({
      title: 'Ville',
      description: 'Lieu\nde résidence',
    })
    expect(view.get('[data-translation-state=incomplete]').text()).toContain(
      '1/2',
    )
  } finally {
    view.unmount()
  }
})

test('opens the referenced translation and returns to the referring field', async () => {
  const view = editor({
    type: 'object',
    $defs: { place: city },
    properties: { city: { $ref: '#/$defs/place' } },
  })
  const body = new DOMWrapper(document.body)
  try {
    await view
      .findAll('[role=treeitem]')
      .find((el) => el.text().includes('city'))!
      .trigger('click')
    await view.get('[aria-label="Translations · city"]').trigger('click')
    const origin = await vi.waitFor(() =>
      body.get(
        '[data-translation-property=title] [data-translation-origin=model]',
      ),
    )
    expect(origin.text()).toContain('Reference')
    expect(origin.text()).toContain('Ville')
    expect(origin.text()).toContain('#/$defs/place')
    await origin.get('button').trigger('click')
    expect(body.get('[role=dialog] h2').text()).toContain('Ville')
    await body
      .findAll('button')
      .find((button) => button.text().includes('Previous field'))!
      .trigger('click')
    expect(body.get('[role=dialog] h2').text()).toContain('city')
    expect(body.get('[data-translation-property=title]').text()).toContain(
      'Ville',
    )
    expect(view.emitted('update:modelValue')).toBeUndefined()
  } finally {
    view.unmount()
  }
})

test('shows external fallback as read-only and lets the local schema mask or inherit it', async () => {
  const url = 'https://example.org/cities'
  const external = { type: 'string', 'x-i18n': { 'en-GB': { title: 'City' } } }
  const modelValue = { type: 'object', properties: { city: { $ref: url } } }
  const view = mount(DataSchemaEditor, {
    attachTo: document.body,
    props: {
      builder: true,
      initialTranslation: '/properties/city',
      resources: { [url]: external },
      modelValue,
      i18n,
    },
  })
  const body = new DOMWrapper(document.body)
  try {
    const origin = await vi.waitFor(() =>
      body.get(
        '[data-translation-property=title] [data-translation-origin=model]',
      ),
    )
    expect(origin.text()).toContain('Fallback · en-GB')
    expect(origin.text()).toContain('External · read only')
    expect(origin.text()).toContain('City')
    expect(origin.find('button').exists()).toBe(false)
    await body.get('[aria-label="Translate · Title"]').trigger('click')
    const input = await vi.waitFor(() => body.get('input[lang=fr]'))
    const dialog = new DOMWrapper(input.element.closest('[role=dialog]')!)
    const mode = dialog.get('[aria-label="Mode · fr"]')
    await mode.setValue('hide')
    expect(dialog.get('[data-translation-origin=model]').text()).toContain(
      'Hidden',
    )
    await mode.setValue('inherit')
    expect(dialog.get('[data-translation-origin=model]').text()).toContain(
      'City',
    )
    await input.setValue('Ville')
    await input.trigger('keydown', { key: 'Enter', ctrlKey: true })
    expect(view.emitted('update:modelValue')[0][0]).toEqual({
      type: 'object',
      properties: { city: { $ref: url, 'x-i18n': { fr: { title: 'Ville' } } } },
    })
    expect(external['x-i18n']).toEqual({ 'en-GB': { title: 'City' } })
  } finally {
    view.unmount()
  }
})

test('applies oneOf titles to their own branches without changing enum or assertions', async () => {
  const view = editor({
    type: 'object',
    properties: {
      choice: {
        type: 'number',
        enum: [0, 1],
        oneOf: [
          { const: 0, title: 'Zéro' },
          { const: 1, title: 'Un' },
        ],
      },
    },
  })
  const body = new DOMWrapper(document.body)
  try {
    await view
      .findAll('[role=treeitem]')
      .find((el) => el.text().includes('choice'))!
      .trigger('click')
    await view.get('[aria-label="Translations · choice"]').trigger('click')
    const trigger = await vi.waitFor(() =>
      body.get('[data-translation-matrix=oneOf]'),
    )
    await trigger.trigger('click')
    const input = await vi.waitFor(() =>
      body.get('[data-choice-path="/1"] input[lang="en-GB"]'),
    )
    await input.setValue('One')
    await input.trigger('keydown', { key: 'Enter', ctrlKey: true })
    expect(view.props('modelValue').properties.choice).toEqual({
      type: 'number',
      enum: [0, 1],
      oneOf: [
        { const: 0, title: 'Zéro' },
        { const: 1, title: 'Un', 'x-i18n': { 'en-GB': { title: 'One' } } },
      ],
    })
  } finally {
    view.unmount()
  }
})
