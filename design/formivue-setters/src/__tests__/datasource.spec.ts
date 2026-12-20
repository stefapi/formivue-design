// Phase 6.2/6.4 — spec DataSourceSetter : transformations verbatim d'ère
// (aller-retour value ⇄ data), dialog arbre/propriétés (Tree maison + ArrayItems
// interne), sélection → form (write-through dans treeDataSource), tri maison
// MoveUp/MoveDown + Remove, ajout de nœud/paire, allowExtendOption.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { nextTick } from 'vue'
import { DOMWrapper, mount } from '@vue/test-utils'
import { GlobalRegistry } from '@formivue-design/core'
import { DataSourceSetter } from '../index'
import {
  transformDataToValue,
  transformValueToData,
} from '../components/DataSourceSetter/shared'

GlobalRegistry.setDesignerLanguage('en-US')

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

const mounted: any[] = []
const register = (x: any) => {
  mounted.push(x)
  return x
}
afterEach(() => {
  while (mounted.length) {
    try {
      mounted.pop()?.unmount()
    } catch {}
  }
  document.body.innerHTML = ''
})

const mountSetter = (props: Record<string, any> = {}) => {
  const onChange = vi.fn()
  const wrapper = register(
    mount(DataSourceSetter as any, {
      props: { value: [], onChange, ...props },
      attachTo: document.body,
    }),
  )
  return { wrapper, onChange }
}

const openDialog = async (wrapper: any) => {
  await wrapper.get('button').trigger('click')
  await nextTick()
  await delay(50)
}

const bodyText = () => document.body.textContent ?? ''
const bodyButtons = () => [...document.body.querySelectorAll('button')]
const bodyTreeItems = () =>
  [...document.body.querySelectorAll('[role="treeitem"]')] as HTMLElement[]

describe('DataSourceSetter — transformations (port verbatim ère)', () => {
  test('transformValueToData : value → nœuds (map label/value + children)', () => {
    const data = transformValueToData([
      { label: 'A', value: 'a', children: [{ label: 'B', value: 'b' }] },
    ])
    expect(data).toHaveLength(1)
    expect(data[0].key).toBeTruthy()
    expect(data[0].duplicateKey).toBe(data[0].key)
    expect(data[0].map).toEqual([
      { label: 'label', value: 'A' },
      { label: 'value', value: 'a' },
    ])
    expect(data[0].children).toHaveLength(1)
    expect(data[0].children?.[0].map).toEqual([
      { label: 'label', value: 'B' },
      { label: 'value', value: 'b' },
    ])
  })

  test('aller-retour transformDataToValue(transformValueToData(value)) = value', () => {
    const value = [
      {
        label: 'A',
        value: 'a',
        children: [{ label: 'B', value: 'b', children: [] }],
      },
    ]
    expect(transformDataToValue(transformValueToData(value))).toEqual(value)
  })
})

describe('DataSourceSetter — dialog arbre + propriétés', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  test('trigger « Manage options » + dialog : titres locaux, arbre des options', async () => {
    const { wrapper } = mountSetter({
      value: [{ label: 'Option A', value: 'a' }],
    })
    expect(wrapper.get('button').text()).toContain('Manage options')
    await openDialog(wrapper)
    expect(bodyText()).toContain('Options')
    expect(bodyText()).toContain('Option details')
    expect(bodyTreeItems()[0].getAttribute('aria-selected')).toBe('true')
    expect(bodyText()).toContain('Stored value')
    expect(bodyText()).toContain('Option A')
    expect(bodyText()).toContain('Add option')
  })

  test('sélection → form des paires (write-through), édition, OK → onChange', async () => {
    const { wrapper, onChange } = mountSetter({
      value: [{ label: 'Option A', value: 'a' }],
    })
    await openDialog(wrapper)
    expect(bodyTreeItems()).toHaveLength(1)
    bodyTreeItems()[0].click()
    await nextTick()
    await delay(50)
    expect(bodyTreeItems()[0].getAttribute('aria-selected')).toBe('true')
    // panneau droit : paires du nœud (label: 'label', value: 'Option A')
    bodyButtons()
      .find((el) => el.textContent === 'Advanced properties')!
      .click()
    await nextTick()
    expect(bodyText()).toContain('Add property')
    const inputs = [
      ...document.body.querySelectorAll('input'),
    ] as HTMLInputElement[]
    expect(inputs.length).toBeGreaterThanOrEqual(2)
    expect(inputs[0].value).toBe('label')
    expect(inputs[1].value).toBe('Option A')
    // édition write-through : la valeur éditée remonte dans l'arbre
    inputs[1].value = 'Changed'
    inputs[1].dispatchEvent(new Event('input'))
    await nextTick()
    await delay(50)
    expect(bodyText()).toContain('Changed')
    // OK → transformDataToValue → onChange
    const ok = bodyButtons().find((b) => b.textContent === 'Apply')
    ok!.click()
    await nextTick()
    await delay(50)
    expect(onChange).toHaveBeenCalled()
    // era-exact : transformDataToValue émet children: [] sur les feuilles
    expect(onChange.mock.calls[0][0]).toEqual([
      { children: [], label: 'Changed', value: 'a' },
    ])
  })

  test('Add Node → nouveau nœud (titre Item N), Remove, tri maison MoveUp/MoveDown', async () => {
    const { wrapper, onChange } = mountSetter({
      value: [
        { label: 'A', value: 'a' },
        { label: 'B', value: 'b' },
      ],
    })
    await openDialog(wrapper)
    expect(bodyTreeItems()).toHaveLength(2)
    // tri maison : MoveDown du premier → ordre inversé à la racine
    const firstItem = bodyTreeItems()[0]
    const moveDown = [...firstItem.querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-label') === 'Move down',
    ) as HTMLElement
    moveDown.click()
    await nextTick()
    await delay(50)
    expect(
      bodyTreeItems().map((i) => i.textContent?.replace(/\s+/g, ' ').trim()),
    ).toEqual(['B', 'A'])
    // MoveUp : retour à l'ordre initial
    const moveUp = [...bodyTreeItems()[1].querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-label') === 'Move up',
    ) as HTMLElement
    moveUp.click()
    await nextTick()
    await delay(50)
    expect(
      bodyTreeItems().map((i) => i.textContent?.replace(/\s+/g, ' ').trim()),
    ).toEqual(['A', 'B'])
    // Remove d'un nœud (titre du nœud)
    const remove = [...bodyTreeItems()[0].querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-label') === 'Remove',
    ) as HTMLElement
    remove.click()
    await nextTick()
    await delay(50)
    expect(bodyTreeItems()).toHaveLength(1)
    // Add Node → un nœud de plus (label par défaut « Item 3 »)
    const addNode = bodyButtons().find((b) =>
      b.textContent?.includes('Add option'),
    ) as HTMLElement
    addNode.click()
    await nextTick()
    await delay(50)
    expect(bodyTreeItems()).toHaveLength(2)
    expect(bodyText()).toContain('Item 2')
    // OK : la valeur repart triée + complétée
    const ok = bodyButtons().find(
      (b) => b.textContent === 'Apply',
    ) as HTMLElement
    ok.click()
    await nextTick()
    await delay(50)
    expect(onChange).toHaveBeenCalled()
    expect(onChange.mock.calls[0][0]).toEqual([
      { children: [], label: 'B', value: 'b' },
      {
        children: [],
        label: 'Item 2',
        value: expect.any(String),
      },
    ])
  })

  test('ajoute une sous-option au parent sélectionné et conserve plusieurs niveaux', async () => {
    const { wrapper, onChange } = mountSetter({
      value: [{ label: 'Parent', value: 'parent' }],
    })
    await openDialog(wrapper)
    const addSubOption = bodyButtons().find((button) =>
      button.textContent?.includes('Add sub-option'),
    )!
    expect(addSubOption.disabled).toBe(false)
    addSubOption.click()
    await nextTick()
    expect(bodyTreeItems()[0].getAttribute('aria-expanded')).toBe('true')
    expect(bodyTreeItems()[1].getAttribute('aria-selected')).toBe('true')

    addSubOption.click()
    await nextTick()
    expect(bodyTreeItems()[2].getAttribute('aria-level')).toBe('3')
    expect(bodyTreeItems()[2].getAttribute('aria-selected')).toBe('true')
    bodyButtons()
      .find((button) => button.textContent === 'Apply')!
      .click()
    await nextTick()
    expect(onChange).toHaveBeenCalledWith([
      {
        label: 'Parent',
        value: 'parent',
        children: [
          {
            label: 'Item 1',
            value: expect.any(String),
            children: [
              { label: 'Item 1', value: expect.any(String), children: [] },
            ],
          },
        ],
      },
    ])
  })

  test('allowTree=false masque l’ajout de sous-options', async () => {
    const { wrapper } = mountSetter({
      allowTree: false,
      value: [{ label: 'Option A', value: 'a' }],
    })
    await openDialog(wrapper)
    bodyTreeItems()[0].click()
    await nextTick()
    expect(bodyText()).not.toContain('Add sub-option')
    expect(bodyText()).toContain('Add option')
  })

  test('allowExtendOption=false : pas de paires ajoutables, label non éditable', async () => {
    const { wrapper } = mountSetter({
      value: [{ label: 'A', value: 'a' }],
      allowExtendOption: false,
    })
    await openDialog(wrapper)
    bodyTreeItems()[0].click()
    await nextTick()
    await delay(50)
    expect(bodyText()).not.toContain('Add property')
    const inputs = [
      ...document.body.querySelectorAll('input'),
    ] as HTMLInputElement[]
    expect(inputs[0].disabled).toBe(true)
  })
})

test('keeps translations outside custom keys and carries them with moved and remaining options', async () => {
  const value = [
    {
      value: 1,
      label: 'One',
      'x-i18n': { de: { label: 'Eins' } },
      children: [{ value: 'x', label: 'Leaf' }],
    },
    { value: 2, label: 'Two' },
  ]
  const { wrapper, onChange } = mountSetter({
    value,
    translationOptions: () => ({
      i18n: { locales: ['en', 'fr'], defaultLocale: 'en' },
    }),
  })
  const body = new DOMWrapper(document.body)
  const edit = async () => {
    const matrix = await vi.waitFor(() =>
      body.get('[data-translation-matrix=options]'),
    )
    await matrix.trigger('click')
    const leaf = await vi.waitFor(() =>
      body.get('[data-choice-path="/0/children/0"] input[lang=fr]'),
    )
    await leaf.setValue('Feuille')
    await body.get('[data-choice-path="/0"] input[lang=fr]').setValue('Un')
    await leaf.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await vi.waitFor(() =>
      expect(
        body.find('table[data-choice-path], [data-choice-path]').exists(),
      ).toBe(false),
    )
  }
  await openDialog(wrapper)
  await edit()
  bodyButtons()
    .find((el) => el.textContent === 'Cancel')!
    .click()
  await nextTick()
  expect(onChange).not.toHaveBeenCalled()
  await openDialog(wrapper)
  await edit()
  bodyTreeItems()[0]
    .querySelector<HTMLButtonElement>('[aria-label="Move down"]')!
    .click()
  await nextTick()
  bodyTreeItems()[0]
    .querySelector<HTMLButtonElement>('[aria-label="Remove"]')!
    .click()
  await nextTick()
  bodyTreeItems()[0].click()
  await nextTick()
  expect(body.findAll('input').map((el) => el.element.value)).not.toContain(
    'x-i18n',
  )
  bodyButtons()
    .find((el) => el.textContent === 'Apply')!
    .click()
  expect(onChange).toHaveBeenCalledWith([
    {
      value: 1,
      label: 'One',
      'x-i18n': { de: { label: 'Eins' }, fr: { label: 'Un' } },
      children: [
        {
          value: 'x',
          label: 'Leaf',
          children: [],
          'x-i18n': { fr: { label: 'Feuille' } },
        },
      ],
    },
  ])
  expect(value[0]['x-i18n']).toEqual({ de: { label: 'Eins' } })
})

test('blocks a reserved translation key typed into the custom pairs', async () => {
  const { wrapper, onChange } = mountSetter({
    value: [{ label: 'City', value: 'c' }],
  })
  await openDialog(wrapper)
  bodyTreeItems()[0].click()
  const body = new DOMWrapper(document.body)
  bodyButtons()
    .find((el) => el.textContent === 'Advanced properties')!
    .click()
  await nextTick()
  const key = await vi.waitFor(() => body.get('input'))
  await key.setValue('x-i18n')
  await vi.waitFor(() =>
    expect(body.get('[role=alert]').text()).toContain('x-i18n'),
  )
  const ok = bodyButtons().find((el) => el.textContent === 'Apply')!
  expect(ok.disabled).toBe(true)
  ok.click()
  expect(onChange).not.toHaveBeenCalled()
  await key.setValue('label')
  await vi.waitFor(() => expect(body.find('[role=alert]').exists()).toBe(false))
})

test('edits the display label without changing a typed value, custom fields or translations', async () => {
  const option = {
    value: 42,
    label: 'Rail',
    extra: 'custom',
    'x-i18n': { es: { label: 'Tren' } },
  }
  const { wrapper, onChange } = mountSetter({
    value: [option],
    allowTree: false,
  })
  expect(wrapper.get('[data-options-count]').text()).toBe('1')
  expect(wrapper.get('[data-options-trigger]').text()).toContain('Rail')
  await openDialog(wrapper)
  const body = new DOMWrapper(document.body)
  await body.get('[data-options-fields] input').setValue('Train')
  expect(bodyTreeItems()[0].textContent).toContain('Train')
  expect(option.label).toBe('Rail')
  await body.get('[data-options-mode]').trigger('click')
  expect(body.findAll('input').map((el) => el.element.value)).toContain('Train')
  await body.get('[data-options-mode]').trigger('click')
  bodyButtons()
    .find((button) => button.textContent === 'Apply')!
    .click()
  expect(onChange).toHaveBeenCalledWith([
    { ...option, label: 'Train', children: [] },
  ])
})

test('starts an empty list, selects new entries and restores the list on cancel', async () => {
  const { wrapper, onChange } = mountSetter()
  expect(wrapper.get('[data-options-trigger]').text()).toContain('Add options')
  await openDialog(wrapper)
  const body = new DOMWrapper(document.body)
  expect(bodyText()).toContain('Add the first option')
  bodyButtons()
    .find((button) => button.textContent?.trim() === 'Add option')!
    .click()
  await vi.waitFor(() =>
    expect(
      document.activeElement ===
        body.get('[data-options-fields] input').element,
    ).toBe(true),
  )
  await body.get('[data-options-fields] input').setValue('City')
  await body.findAll('[data-options-fields] input')[1].setValue('city')
  expect(bodyTreeItems()[0].getAttribute('aria-selected')).toBe('true')
  bodyButtons()
    .find((button) => button.textContent === 'Cancel')!
    .click()
  await nextTick()
  expect(onChange).not.toHaveBeenCalled()
  expect(wrapper.get('[data-options-trigger]').text()).toContain('Add options')
})
