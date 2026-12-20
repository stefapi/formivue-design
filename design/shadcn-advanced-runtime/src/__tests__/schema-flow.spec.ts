import { defineComponent, h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { Materials, FormActionProvider } from '@formivue-design/formivue-vue'
import { TreeNode, type ITreeNode } from '@formivue-design/core'
import {
  AdvancedMaterials,
  AdvancedPreviewFrame,
  Badge,
  AddressProvidersKey,
  type AddressProvider,
} from '../index'

const { SchemaField } = createSchemaField({
  components: { ...Materials, ...AdvancedMaterials },
})

const field = (
  component: string,
  name: string,
  options: { props?: ITreeNode['props']; children?: ITreeNode[] } = {},
): ITreeNode => ({
  componentName: 'Field',
  props: { name, type: 'void', 'x-component': component, ...options.props },
  children: options.children,
})

const input = (name: string, title: string, component = 'Input') =>
  field(component, name, {
    props: {
      type: component === 'TagsInput' ? 'array' : 'string',
      title,
      required: true,
      'x-decorator': 'FormItem',
    },
  })

function renderExport(
  children: ITreeNode[],
  options?: Parameters<typeof createForm>[0],
  scope = {},
  {
    frame = false,
    trusted = false,
    addresses = undefined as Record<string, AddressProvider> | undefined,
  } = {},
) {
  const tree = new TreeNode({ componentName: 'Form', children })
  const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
  expect(
    transformToSchema(transformToTreeNode(exported, { trusted })).schema
      .properties,
  ).toMatchObject(exported.schema.properties)
  const form = createForm(options)
  const view = mount(
    defineComponent({
      setup() {
        const render = () =>
          h(FormProvider, { form }, () =>
            h(SchemaField, { schema: exported.schema, scope }),
          )
        return () => (frame ? h(AdvancedPreviewFrame, {}, render) : render())
      },
    }),
    {
      attachTo: document.body,
      global: {
        provide: addresses
          ? { [AddressProvidersKey as symbol]: addresses }
          : {},
      },
    },
  )
  return { view, form }
}

describe('advanced schema bindings', () => {
  test('renders fallback badge text when the canvas supplies an empty slot', () => {
    const view = mount(Badge, {
      props: { text: 'Configured badge' },
      slots: { default: () => [] },
    })
    try {
      expect(view.text()).toBe('Configured badge')
    } finally {
      view.unmount()
    }
  })

  test.each(['Questionnaire', 'Stepper'])(
    '%s validates only its route and keeps answers after going back',
    async (component) => {
      const submit = vi.fn()
      const { view, form } = renderExport(
        [
          field(component, 'flow', {
            props: {
              'x-component-props': {
                onSubmit: '{{submit}}',
                ...(component === 'Stepper'
                  ? { vertical: true, showProgress: true }
                  : {}),
              },
            },
            children: [
              field(`${component}Step`, 'intro', {
                props: {
                  'x-component-props': {
                    title: 'Start',
                    branches: [
                      { path: 'choice', equals: 'skip', next: 'review' },
                    ],
                  },
                },
                children: [input('choice', 'Choice')],
              }),
              field(`${component}Step`, 'details', {
                props: { 'x-component-props': { title: 'Details' } },
                children: [input('detailsValue', 'Details value')],
              }),
              field(`${component}Step`, 'review', {
                props: { 'x-component-props': { title: 'Review' } },
              }),
            ],
          }),
        ],
        undefined,
        { submit },
        { trusted: true },
      )
      const press = async (label: string) => {
        const button = view
          .findAll('button')
          .find((item) => item.text() === label)
        expect(button).toBeDefined()
        await button.trigger('click')
        await flushPromises()
      }
      try {
        expect(view.find('h3').text()).toBe('Start')
        await press('Next')
        if (component === 'Stepper') {
          expect(view.get('ol').classes()).toContain('flex-col')
          expect(view.get('[aria-current=step]').attributes('data-state')).toBe(
            'error',
          )
          expect(
            view.get('[role=progressbar]').attributes('aria-valuemax'),
          ).toBe('3')
        }
        expect(view.find('h3').text()).toBe('Start')
        await view
          .get('input[aria-label="Choice"], input[id="flow.intro.choice"]')
          .setValue('skip')
        await press('Next')
        expect(view.find('h3').text()).toBe('Review')
        if (component === 'Stepper')
          expect(
            view.get('[role=progressbar]').attributes('aria-valuemax'),
          ).toBe('2')
        await press('Previous')
        expect(form.values.choice).toBe('skip')
        expect(view.find('h3').text()).toBe('Start')
        await press('Next')
        await press('Finish')
        expect(submit).toHaveBeenCalledExactlyOnceWith({ choice: 'skip' })
        expect(view.get('[role="status"]').text()).toBe('Completed')
      } finally {
        view.unmount()
      }
    },
  )

  test('preserves nested fields in resizable panels, carousel slides and scroll areas', async () => {
    const { view, form } = renderExport([
      field('Resizable', 'layout', {
        children: [
          field('ResizablePanel', 'left', {
            children: [
              input('tags', 'Keywords', 'TagsInput'),
              field('ScrollArea', 'scroll', {
                children: [input('code', 'Code', 'InputOTP')],
              }),
            ],
          }),
          field('ResizablePanel', 'right', {
            children: [
              field('Carousel', 'carousel', {
                children: [
                  field('CarouselSlide', 'first', {
                    children: [input('firstValue', 'First field')],
                  }),
                  field('CarouselSlide', 'second', {
                    children: [input('secondValue', 'Second field')],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ])
    try {
      await flushPromises()
      const tag = view.get('input[aria-label="Keywords"]')
      await tag.setValue('alpha')
      await tag.trigger('keydown', { key: 'Enter' })
      expect(form.values.tags).toEqual(['alpha'])
      expect(view.text()).toContain('alpha')
      expect(form.query('layout.left.scroll.code').take()).toBeDefined()
      expect(view.find('input[aria-label="Code 1 / 6"]').exists()).toBe(true)
      await view
        .get('input[id="layout.right.carousel.second.secondValue"]')
        .setValue('kept')
      expect(form.values.secondValue).toBe('kept')
      expect(view.get('[role="separator"]').attributes('aria-label')).toBe(
        'Resize panels',
      )
    } finally {
      view.unmount()
    }
  })

  test.each([
    { component: 'Sheet', frame: false },
    { component: 'Sheet', frame: true },
    { component: 'Drawer', frame: false },
    { component: 'Drawer', frame: true },
  ])(
    '$component keeps its fields mounted as it opens and closes (preview frame: $frame)',
    async ({ component, frame }) => {
      const { view, form } = renderExport(
        [
          field(component, 'overlay', {
            props: {
              'x-component-props': {
                title: 'Panel',
                triggerText: 'Open panel',
              },
            },
            children: [input('answer', 'Answer')],
          }),
        ],
        undefined,
        {},
        { frame },
      )
      try {
        expect(form.query('overlay.answer').take()).toBeDefined()
        expect(document.body.querySelector('[role="dialog"]')).toBeNull()
        await view.get('button').trigger('click')
        await flushPromises()
        const dialog = document.body.querySelector('[role="dialog"]')
        expect(dialog).not.toBeNull()
        expect(!!dialog.closest('[data-advanced-overlay-frame]')).toBe(frame)
        if (component === 'Sheet') {
          expect(dialog.classList.contains(frame ? 'absolute' : 'fixed')).toBe(
            true,
          )
          expect(dialog.classList.contains('relative')).toBe(false)
        }
        const answer = dialog.querySelector<HTMLInputElement>('input')
        answer.value = 'First answer'
        answer.dispatchEvent(new Event('input', { bubbles: true }))
        await flushPromises()
        expect(form.values.answer).toBe('First answer')
        dialog.querySelector<HTMLButtonElement>('[aria-label="Close"]').click()
        await flushPromises()
        expect(document.body.querySelector('[role="dialog"]')).toBeNull()
        expect(view.get('input').element).toBe(answer)
        await view.get('button').trigger('click')
        await flushPromises()
        expect(document.body.querySelector('[role="dialog"] input')).toBe(
          answer,
        )
      } finally {
        view.unmount()
      }
    },
  )

  test('filters and selects a combobox option and preserves numeric toggle values', async () => {
    const options = [
      { value: 'a', label: 'Apple' },
      { value: 'b', label: 'Banana' },
    ]
    const { view, form } = renderExport([
      field('Combobox', 'fruit', {
        props: { type: 'string', title: 'Fruit', enum: options },
      }),
      field('ToggleGroup', 'amount', {
        props: {
          type: 'array',
          title: 'Amount',
          enum: [
            {
              value: 0,
              label: 'None',
              image: '/none.svg',
              description: 'No charge',
            },
            { value: 2, label: 'Two' },
          ],
          'x-component-props': { multiple: true, variant: 'cards' },
        },
      }),
    ])
    try {
      expect(view.get('[data-variant=cards] img').attributes('src')).toBe(
        '/none.svg',
      )
      const combobox = view.get('input[aria-label="Fruit"]')
      await combobox.setValue('Ban')
      await flushPromises()
      const matches =
        document.body.querySelectorAll<HTMLElement>('[role="option"]')
      expect(Array.from(matches, (option) => option.textContent)).toEqual([
        'Banana',
      ])
      matches[0].click()
      await flushPromises()
      expect(form.values.fruit).toBe('b')
      const toggles = view.findAll('button[aria-pressed]')
      expect(toggles).toHaveLength(2)
      await toggles[0].trigger('click')
      await toggles[1].trigger('click')
      expect(form.values.amount).toEqual([0, 2])
    } finally {
      view.unmount()
    }
  })
})

test('TreeTransfer moves active leaves in both directions and keeps ancestor context', async () => {
  const { view, form } = renderExport(
    [
      field('TreeTransfer', 'cities', {
        props: {
          type: 'array',
          enum: [
            {
              label: 'France',
              value: 'fr',
              children: [
                {
                  label: 'Essonne',
                  value: '91',
                  children: [
                    { label: 'Évry', value: 0 },
                    { label: 'Massy', value: '0' },
                    { label: 'Orsay', value: 3, disabled: true },
                  ],
                },
              ],
            },
          ],
        },
      }),
    ],
    { initialValues: { cities: ['missing'] } },
  )
  try {
    const source = 'section[aria-label="Available"] '
    const dest = 'section[aria-label="Selected"] '
    const box = (name: string, side = source) =>
      view.get<HTMLInputElement>(side + 'input[aria-label="' + name + '"]')
    const action = (text: string) =>
      view
        .findAll('button')
        .find((b) => b.text().startsWith(text))!
        .trigger('click')
    expect(box('Orsay').element.disabled).toBe(true)
    await box('Massy').setValue(true)
    expect(box('France').element.indeterminate).toBe(true)
    await box('Massy').setValue(false)
    await view.get(source + 'input[type=search]').setValue('evry')
    await box('France').setValue(true)
    await action('Add')
    expect(form.values.cities).toEqual(['missing', 0])
    expect(box('Essonne', dest).exists()).toBe(true)
    await view.get(source + 'input[type=search]').setValue('')
    await box('France').setValue(true)
    await action('Add')
    expect(form.values.cities).toEqual(['missing', 0, '0'])
    await box('France', dest).setValue(true)
    await action('Remove')
    expect(form.values.cities).toEqual(['missing'])
  } finally {
    view.unmount()
  }
})

test('TableTransfer keeps page selections, filters columns and respects read-only modes', async () => {
  const { view, form } = renderExport([
    field('TableTransfer', 'people', {
      props: {
        type: 'array',
        enum: [
          { value: 1, label: 'Alice', team: 'R&D' },
          { value: '1', label: 'Bob', team: 'Équipe B' },
          { value: 3, label: 'Carla', disabled: true },
        ],
        'x-component-props': {
          columns: [
            { key: 'label', title: 'Contact' },
            { key: 'team', title: 'Team' },
          ],
          pageSize: 1,
        },
      },
    }),
  ])
  try {
    const box = (name: string) =>
      view.get<HTMLInputElement>('input[aria-label="' + name + '"]')
    await box('Alice').setValue(true)
    await view
      .findAll('button')
      .find((b) => b.text() === '›')!
      .trigger('click')
    await box('Bob').setValue(true)
    await view.get('input[type=search]').setValue('equipe')
    expect(view.text()).toContain('Équipe B')
    await view
      .findAll('button')
      .find((b) => b.text().startsWith('Add'))!
      .trigger('click')
    expect(form.values.people).toEqual([1, '1'])
    await view.get('input[type=search]').setValue('')
    expect(box('Carla').element.disabled).toBe(true)
    form.setPattern('readOnly')
    await flushPromises()
    expect(box('Alice').element.disabled).toBe(true)
    form.setPattern('readPretty')
    await flushPromises()
    expect(view.text()).toContain('Alice, Bob')
    expect(view.find('input').exists()).toBe(false)
  } finally {
    view.unmount()
  }
})

test('Descriptions static items survive export and yield to bound fields', async () => {
  const staticItems = [{ label: 'Destination', value: 'Lyon' }]
  const { view } = renderExport([
    field('Input', 'city', {
      props: { type: 'string', title: 'City', default: 'Nice' },
    }),
    field('Descriptions', 'sample', {
      props: { 'x-component-props': { staticItems } },
    }),
    field('Descriptions', 'bound', {
      props: { 'x-component-props': { staticItems, fields: ['city'] } },
    }),
  ])
  try {
    await flushPromises()
    expect(view.findAll('dl').map((list) => list.text())).toEqual([
      'DestinationLyon',
      'CityNice',
    ])
  } finally {
    view.unmount()
  }
})

test('Descriptions follows edits, nested option labels and hidden fields through JSON', async () => {
  const { form, view } = renderExport(
    [
      field('Input', 'contact', {
        props: { type: 'string', title: 'Contact', default: 'Alice' },
      }),
      field('TreeSelect', 'city', {
        props: {
          type: 'string',
          title: 'City',
          enum: [
            {
              label: 'France',
              value: 'fr',
              children: [{ label: 'Paris', value: 'paris' }],
            },
          ],
          default: 'paris',
        },
      }),
      field('Password', 'secret', {
        props: { type: 'string', default: 'secret123' },
      }),
      field('Descriptions', 'review', {
        props: {
          'x-component-props': {
            fields: ['contact', 'city', 'secret', 'amount', 'ok'],
            emptyText: 'Missing',
          },
        },
      }),
    ],
    { initialValues: { amount: 0, ok: false } },
  )
  try {
    await flushPromises()
    expect(view.get('dl').text()).toContain('ContactAlice')
    expect(view.get('dl').text()).toContain('CityParis')
    expect(view.get('dl').text()).not.toContain('secret123')
    expect(view.get('dl').text()).toContain('amount0okfalse')
    form.setValuesIn('contact', 'Bob')
    form.setFieldState('city', (s) => {
      s.display = 'hidden'
    })
    await flushPromises()
    expect(view.get('dl').text()).toContain('ContactBob')
    expect(view.get('dl').text()).not.toContain('Paris')
  } finally {
    view.unmount()
  }
})

test('RangeSlider preserves numeric thresholds, keyboard steps and minimum distances', async () => {
  const { form, view } = renderExport([
    field('RangeSlider', 'limits', {
      props: {
        type: 'array',
        title: 'Budget',
        default: [10, 20, 40],
        'x-component-props': {
          step: 5,
          minDistance: 5,
          handles: 3,
          unit: '€',
          marks: [0, 50, 100],
        },
      },
    }),
  ])
  try {
    await flushPromises()
    const thumbs = () => view.findAll('[role=slider]')
    expect(thumbs().map((t) => t.attributes('aria-valuenow'))).toEqual([
      '10',
      '20',
      '40',
    ])
    expect(thumbs()[1].attributes('aria-label')).toBe('Budget 2')
    ;(thumbs()[1].element as HTMLElement).focus()
    await thumbs()[1].trigger('keydown', { key: 'ArrowLeft' })
    await thumbs()[1].trigger('keydown', { key: 'ArrowLeft' })
    expect(form.values.limits).toEqual([10, 15, 40])
    form.setPattern('readOnly')
    await flushPromises()
    await thumbs()[1].trigger('keydown', { key: 'ArrowRight' })
    expect(form.values.limits).toEqual([10, 15, 40])
    form.setPattern('readPretty')
    await flushPromises()
    expect(view.text()).toContain('10 € · 15 € · 40 €')
    expect(thumbs()).toHaveLength(0)
  } finally {
    view.unmount()
  }
})

test('MultiDatePicker selects independent days, enforces bounds and clears in the preview frame', async () => {
  const { form, view } = renderExport(
    [
      field('MultiDatePicker', 'days', {
        props: {
          type: 'array',
          default: ['2026-03-12'],
          'x-component-props': {
            min: '2026-03-03',
            max: '2026-03-28',
            locale: 'fr-FR',
            disabledDates: ['2026-03-11'],
            maxCount: 2,
          },
        },
      }),
    ],
    undefined,
    {},
    { frame: true },
  )
  try {
    await view.get('[data-slot=multi-date-picker]').trigger('click')
    await flushPromises()
    const day = (id: string) =>
      view.get(
        '[data-advanced-overlay-frame] [data-slot="calendar-trigger"][data-value="2026-03-' +
          id +
          '"]',
      )
    for (const id of ['02', '11', '29'])
      expect(day(id).attributes('aria-disabled')).toBe('true')
    await day('06').trigger('click')
    await flushPromises()
    expect(form.values.days).toEqual(['2026-03-06', '2026-03-12'])
    expect(day('07').attributes('aria-disabled')).toBe('true')
    await day('12').trigger('click')
    await flushPromises()
    expect(form.values.days).toEqual(['2026-03-06'])
    await view
      .findAll('button')
      .find((b) => b.text() === 'Effacer')!
      .trigger('click')
    expect(form.values.days).toEqual([])
    form.setValuesIn('days', ['2026-03-18'])
    form.setPattern('readPretty')
    await flushPromises()
    expect(view.text()).toContain('18 mars 2026')
  } finally {
    view.unmount()
  }
})

test('ColorPicker validates HEX, keeps opacity, handles presets and clears', async () => {
  const { form, view } = renderExport([
    field('ColorPicker', 'accent', {
      props: {
        type: 'string',
        'x-component-props': {
          alpha: true,
          presets: ['#abc', 'bad-color', '#12345680'],
        },
      },
    }),
  ])
  try {
    await view.get('[aria-label="#AABBCC"]').trigger('click')
    expect(form.values.accent).toBe('#AABBCC')
    await view.get('input[type=range]').setValue('128')
    expect(form.values.accent).toBe('#AABBCC80')
    await view.get('input[type=color]').setValue('#ffee00')
    expect(form.values.accent).toBe('#FFEE0080')
    await view.get('input[type=text]').setValue('not-hex')
    expect(form.values.accent).toBe('#FFEE0080')
    await view.get('input[type=text]').setValue('#0123')
    expect(form.values.accent).toBe('#00112233')
    await view.get('[aria-label=Clear]').trigger('click')
    expect(form.values.accent).toBe('')
    await view.get('[aria-label="#12345680"]').trigger('click')
    form.setPattern('readPretty')
    await flushPromises()
    expect(view.text()).toContain('#12345680')
    expect(view.find('input').exists()).toBe(false)
  } finally {
    view.unmount()
  }
})

test('RangeSlider permits an exact decimal minimum distance', async () => {
  const { form, view } = renderExport([
    field('RangeSlider', 'interval', {
      props: {
        type: 'array',
        default: [0.2, 0.4],
        'x-component-props': { step: 0.1, minDistance: 0.1, max: 1 },
      },
    }),
  ])
  try {
    await flushPromises()
    const upper = view.findAll('[role=slider]')[1]
    ;(upper.element as HTMLElement).focus()
    await upper.trigger('keydown', { key: 'ArrowLeft' })
    expect(form.values.interval).toEqual([0.2, 0.3])
    await upper.trigger('keydown', { key: 'ArrowLeft' })
    expect(form.values.interval).toEqual([0.2, 0.3])
  } finally {
    view.unmount()
  }
})

test('MultiDatePicker retains the active month when adding an earlier day', async () => {
  const { form, view } = renderExport(
    [
      field('MultiDatePicker', 'days', {
        props: { type: 'array', default: ['2026-04-04'] },
      }),
    ],
    undefined,
    {},
    { frame: true },
  )
  try {
    await view.get('[data-slot=multi-date-picker]').trigger('click')
    await flushPromises()
    await view.get('[data-slot=calendar-prev-button]').trigger('click')
    await flushPromises()
    const day = '[data-value="2026-03-10"]:not([data-outside-view])'
    await view.get(day).trigger('click')
    await flushPromises()
    expect(form.values.days).toEqual(['2026-03-10', '2026-04-04'])
    expect(view.get(day).attributes('data-selected')).toBeDefined()
  } finally {
    view.unmount()
  }
})

test('AutoComplete keeps free text, matches accents and skips disabled options at the keyboard', async () => {
  const { form, view } = renderExport([
    field('AutoComplete', 'city', {
      props: {
        type: 'string',
        title: 'City',
        enum: [
          { value: 'x', label: 'Évry Nord', disabled: true },
          { value: 0, label: 'Évry' },
          { value: 'paris', label: 'Paris' },
        ],
        'x-component-props': { minChars: 2 },
      },
    }),
  ])
  try {
    const input = view.get('input')
    await input.setValue('e')
    expect(view.find('[role=listbox]').exists()).toBe(false)
    await input.setValue('evry')
    expect(view.findAll('[role=option]')).toHaveLength(2)
    await view.get('[aria-disabled=true]').trigger('click')
    expect(form.values.city).toBe('evry')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(form.values.city).toBe('Évry')
    await input.setValue('Other city')
    expect(form.values.city).toBe('Other city')
    await input.trigger('keydown', { key: 'Escape' })
    expect(view.find('[role=listbox]').exists()).toBe(false)
    form.setPattern('readPretty')
    await flushPromises()
    expect(view.text()).toContain('Other city')
  } finally {
    view.unmount()
  }
})
test('Mentions edits the active word at the caret and preserves surrounding text', async () => {
  const { form, view } = renderExport([
    field('Mentions', 'note', {
      props: {
        type: 'string',
        enum: [
          { label: 'Élodie', value: 'elo', prefix: '@' },
          { label: 'Order', value: 42, prefix: '#' },
        ],
        'x-component-props': { prefixes: ['@', '#'] },
      },
    }),
  ])
  try {
    const input = view.get<HTMLTextAreaElement>('textarea')
    await input.setValue('name@example.org')
    expect(view.find('[role=listbox]').exists()).toBe(false)
    await input.setValue('Merci @elodie, à demain')
    input.element.setSelectionRange(9, 9)
    await input.trigger('click')
    expect(view.get('[role=option]').text()).toContain('Élodie')
    await view.get('[role=option]').trigger('click')
    await flushPromises()
    expect(form.values.note).toBe('Merci @elo, à demain')
    expect(input.element.selectionStart).toBe(10)
    await input.setValue('Dossier #')
    expect(view.findAll('[role=option]')).toHaveLength(1)
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(form.values.note).toBe('Dossier #42 ')
    form.setPattern('readOnly')
    await flushPromises()
    expect(input.element.readOnly).toBe(true)
  } finally {
    view.unmount()
  }
})

test('indicators follow form values through JSON without storing display fields', async () => {
  const { view, form } = renderExport(
    [
      input('score', 'Score'),
      field('Statistic', 'total', {
        props: {
          'x-component-props': {
            sourcePath: 'score',
            format: 'currency',
            locale: 'en-US',
            currency: 'USD',
          },
        },
      }),
      field('Progress', 'progress', {
        props: {
          'x-component-props': {
            sourcePath: 'score',
            goalPath: 'limits.goal',
            showValues: true,
          },
        },
      }),
      field('QRCode', 'code', {
        props: {
          'x-component-props': { sourcePath: 'score', errorText: 'Too long' },
        },
      }),
    ],
    { initialValues: { score: '0', limits: { goal: 20 } } },
  )
  try {
    await flushPromises()
    expect(view.get('[data-slot=statistic]').text()).toBe('$0.00')
    const path = view.get('svg path').attributes('d')
    form.setValuesIn('score', '25')
    await flushPromises()
    expect(view.get('svg path').attributes('d')).not.toBe(path)
    expect(view.get('[role=progressbar]').attributes('aria-valuenow')).toBe(
      '20',
    )
    expect(view.text()).toContain('25 / 20')
    expect(form.values).toEqual({ score: '25', limits: { goal: 20 } })
    form.setValuesIn('limits.goal', 0)
    form.setValuesIn('score', 'a'.repeat(8000))
    await flushPromises()
    expect(view.find('[role=progressbar]').exists()).toBe(false)
    expect(view.get('figure').text()).toBe('Too long')
    form.setFieldState('score', (s) => {
      s.display = 'hidden'
    })
    await flushPromises()
    expect(view.get('figure').text()).toBe('—')
  } finally {
    view.unmount()
  }
})

test('Calendar handles leap days, availability and month boundaries after export', async () => {
  const { view, form } = renderExport([
    field('Calendar', 'agenda', {
      props: {
        'x-component-props': {
          initialDate: '2024-01-31',
          locale: 'fr-FR',
          events: [
            { date: '2024-02-29', title: 'Matin', status: 'available' },
            { date: '2024-02-29', title: 'Soir', status: 'busy' },
          ],
        },
      },
    }),
  ])
  try {
    await view.get('[aria-label="Next month"]').trigger('click')
    expect(view.get('time').attributes('datetime')).toBe('2024-02-29')
    expect(view.get('ul').text()).toContain('AvailableMatin')
    expect(view.get('ul').text()).toContain('BusySoir')
    await view
      .get('[data-date="2024-02-29"]')
      .trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2024-03-01')
    await view
      .get('[data-date="2024-03-01"]')
      .trigger('keydown', { key: 'ArrowLeft' })
    await view.get('[data-date="2024-02-01"]').trigger('click')
    expect(view.text()).toContain('No events')
    expect(form.values).toEqual({})
  } finally {
    view.unmount()
  }
})
test('Tour anchors to the field, supports missing targets and returns focus', async () => {
  const { view } = renderExport([
    input('name', 'Name'),
    field('Tour', 'help', {
      props: {
        'x-component-props': {
          steps: [
            { title: 'Your name', path: 'name' },
            { title: 'Check', path: 'missing' },
          ],
        },
      },
    }),
  ])
  try {
    await flushPromises()
    const start = view.get('[data-slot=tour] button')
    await start.trigger('click')
    expect(view.get('[data-slot=form-item-control]').text()).toContain(
      'Your name',
    )
    await view.get('[data-slot=tour-step] button:last-child').trigger('click')
    expect(view.get('[data-slot=tour]').text()).toContain('Check')
    await view
      .get('[data-slot=tour-step]')
      .trigger('keydown', { key: 'Escape' })
    await flushPromises()
    expect(document.activeElement).toBe(start.element)
    expect(view.find('[data-slot=tour-step]').exists()).toBe(false)
  } finally {
    view.unmount()
  }
})
test('DataTable combines filters, ordered sorts, pinned cells and keyed details', async () => {
  const { view } = renderExport([
    field('DataTable', 'sales', {
      props: {
        'x-component-props': {
          multiSort: true,
          columns: [
            { key: 'team', title: 'Team', fixed: 'left', filterable: true },
            {
              key: 'amount',
              title: 'Amount',
              filterable: true,
              fixed: 'right',
            },
            { key: 'note', title: 'Note', detail: true },
          ],
          rows: [
            { id: 1, team: 'B', amount: 1, note: 'first' },
            { id: 2, team: 'A', amount: 20, note: 'second' },
            { id: 3, team: 'A', amount: 10, note: 'third' },
          ],
        },
      },
    }),
  ])
  try {
    const buttons = view.findAll('th button')
    await buttons[0].trigger('click')
    await buttons[1].trigger('click')
    expect(view.get('tbody tr').text()).toContain('A10')
    expect(view.get('td').attributes('style')).toContain('sticky')
    await view.get('td button').trigger('click')
    expect(view.get('dd').text()).toBe('third')
    await buttons[1].trigger('click')
    expect(view.get('tbody tr').text()).toContain('A20')
    expect(view.get('dd').text()).toBe('third')
    const filters = view.findAll('th input')
    await filters[0].setValue('a')
    await filters[1].setValue('1')
    expect(view.findAll('tbody tr')).toHaveLength(2)
    await view.get('td button').trigger('click')
    expect(view.get('tbody').text()).toBe('+A10')
  } finally {
    view.unmount()
  }
})

const matrixRows = [
  { id: 'first', label: 'First', required: true },
  { id: 'second', label: 'Second' },
]
const matrixColumns = [
  { id: 'bad', label: 'Bad' },
  { id: 'good', label: 'Good' },
]

test.each([true, false])(
  'Matrix stores stable choices and validates mandatory rows (multiple=%s)',
  async (multiple) => {
    const { view, form } = renderExport([
      field('Matrix', 'survey', {
        props: {
          type: 'object',
          'x-component-props': {
            rows: matrixRows,
            columns: matrixColumns,
            multiple,
          },
        },
      }),
    ])
    try {
      await expect(form.validate()).rejects.toBeTruthy()
      const input = view.get<HTMLInputElement>('[data-cell="0-0"]')
      await input.setValue(true)
      await input.trigger('keydown', { key: 'ArrowRight' })
      expect(document.activeElement).toBe(view.get('[data-cell="0-1"]').element)
      if (multiple) await view.get('[data-cell="0-1"]').setValue(true)
      expect(form.values.survey.first).toEqual(
        multiple ? ['bad', 'good'] : 'good',
      )
      await form.validate()
      const survey = form.query('survey').take()
      survey.setComponentProps({
        rows: [...matrixRows].reverse(),
        columns: [...matrixColumns].reverse(),
      })
      await vi.waitFor(() =>
        expect(
          view.get<HTMLInputElement>('[data-cell="1-0"]').element.checked,
        ).toBe(true),
      )
      survey.setPattern('readPretty')
      await vi.waitFor(() => expect(view.find('input').exists()).toBe(false))
      expect(view.text()).toContain('✓')
    } finally {
      view.unmount()
    }
  },
)

test('MatrixTable commits typed blocks atomically and preserves unrelated rows', async () => {
  const columns = [
    { id: 'qty', label: 'Qty', type: 'number', min: 0 },
    { id: 'active', label: 'Active', type: 'boolean' },
    { id: 'day', label: 'Day', type: 'date' },
    { id: 'plan', label: 'Plan', type: 'select', options: ['A', 'B'] },
  ]
  const { view, form } = renderExport([
    field('MatrixTable', 'entries', {
      props: {
        type: 'object',
        'x-component-props': { rows: matrixRows, columns },
      },
    }),
  ])
  try {
    const paste = (text: string) =>
      view
        .get('[data-cell="0-0"]')
        .trigger('paste', { clipboardData: { getData: () => text } })
    await paste('2,5\tfalse\t2024-02-29\tB\n3\ttrue\t2025-03-01\tA')
    expect(form.values.entries).toEqual({
      first: { qty: 2.5, active: false, day: '2024-02-29', plan: 'B' },
      second: { qty: 3, active: true, day: '2025-03-01', plan: 'A' },
    })
    await form.validate()
    await paste('5\ttrue\t2025-02-29\tA')
    expect(view.get('[role=alert]').text()).toContain('First / Day')
    expect(form.values.entries.first.qty).toBe(2.5)
    await view.get('[data-cell="0-0"]').setValue('-1')
    await expect(form.validate()).rejects.toBeTruthy()
    const file = view.get('input[type=file]')
    Object.defineProperty(file.element, 'files', {
      value: [{ text: async () => 'id;plan;qty\r\nfirst;A;7' }],
    })
    await file.trigger('change')
    await flushPromises()
    expect(form.values.entries.first).toEqual({
      qty: 7,
      active: false,
      day: '2024-02-29',
      plan: 'A',
    })
    expect(form.values.entries.second.qty).toBe(3)
    await form.validate()
    form.query('entries').take().setPattern('readOnly')
    await vi.waitFor(() =>
      expect(view.find('input[type=file]').exists()).toBe(false),
    )
    await paste('8')
    expect(form.values.entries.first.qty).toBe(7)
  } finally {
    view.unmount()
  }
})

describe('Signature', () => {
  const png =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2NkYGD4DwABBAEAHnOcQAAAAABJRU5ErkJggg=='
  function capture(settings = {}, required = false) {
    const pixels = new Uint8ClampedArray(80)
    for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255
    const ctx = {
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      clearRect: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      getImageData: () => ({ data: pixels }),
    }
    const get = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(ctx as any)
    const encode = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockReturnValue(png)
    const { view, form } = renderExport([
      field('Signature', 'sign', {
        props: { type: 'string', required, 'x-component-props': settings },
      }),
    ])
    const click = (label: string) =>
      view
        .findAll('button')
        .find((b) => b.text() === label)
        .trigger('click')
    return {
      view,
      form,
      ctx,
      pixels,
      click,
      dispose: () => {
        view.unmount()
        get.mockRestore()
        encode.mockRestore()
        vi.unstubAllGlobals()
      },
    }
  }
  test('validates drafts, confirms typed signatures, locks and resets', async () => {
    const { view, form, ctx, click, dispose } = capture({}, true)
    try {
      await expect(form.validate()).rejects.toBeTruthy()
      await click('Type')
      await view.get('input').setValue('Alex')
      expect(ctx.fillText).toHaveBeenCalledWith('Alex', 450, 150, 840)
      expect(form.values.sign).toBeFalsy()
      await click('Confirm signature')
      await flushPromises()
      expect(form.values.sign).toBe(png)
      await form.validate()
      expect(view.get('img').attributes('src')).toBe(png)
      expect(view.get('a[download]').attributes('href')).toBe(png)
      expect(view.text()).toContain('Signature locked')
      expect(view.find('button').exists()).toBe(false)
      await form.reset()
      await flushPromises()
      expect(view.find('canvas').exists()).toBe(true)
    } finally {
      dispose()
    }
  })
  test('draws, undoes a stroke, rejects blank images and can clear an unlocked signature', async () => {
    const { view, form, ctx, click, pixels, dispose } = capture({
      lockOnConfirm: false,
      allowExport: false,
    })
    try {
      const pad = view.get('canvas')
      vi.spyOn(pad.element, 'getBoundingClientRect').mockReturnValue({
        width: 450,
        height: 150,
        left: 0,
        top: 0,
      } as DOMRect)
      const stroke = async (x: number) => {
        await pad.trigger('pointerdown', {
          pointerId: 1,
          button: 0,
          clientX: x,
          clientY: 20,
        })
        await pad.trigger('pointerup', {
          pointerId: 1,
          button: 0,
          clientX: x + 10,
          clientY: 30,
        })
      }
      await stroke(10)
      await stroke(30)
      await click('Undo last stroke')
      expect(ctx.lineTo).toHaveBeenLastCalledWith(40, 60)
      await expect(form.validate()).rejects.toBeTruthy()
      pixels.fill(255)
      await click('Confirm signature')
      expect(view.find('[role=alert]').exists()).toBe(true)
      expect(form.values.sign).toBeFalsy()
      for (let i = 0; i < pixels.length; i += 4) pixels[i] = 0
      await click('Confirm signature')
      await flushPromises()
      expect(form.values.sign).toBe(png)
      expect(view.find('a').exists()).toBe(false)
      await click('Clear')
      await flushPromises()
      expect(form.values.sign).toBeFalsy()
    } finally {
      dispose()
    }
  })
  test('checks image bytes, ignores cancelled imports and supports read-only mode', async () => {
    const { view, form, click, ctx, dispose } = capture()
    try {
      const image = { width: 400, height: 100, close: vi.fn() }
      const decode = vi.fn().mockResolvedValue(image)
      vi.stubGlobal('createImageBitmap', decode)
      await click('Import')
      const input = view.get('input[type=file]')
      const upload = (bytes: number[]) => {
        Object.defineProperty(input.element, 'files', {
          configurable: true,
          value: [
            {
              type: 'image/jpeg',
              size: 4,
              slice: () => ({
                arrayBuffer: async () => new Uint8Array(bytes).buffer,
              }),
            },
          ],
        })
        return input.trigger('change')
      }
      await upload([1, 2])
      await flushPromises()
      expect(decode).not.toHaveBeenCalled()
      expect(view.find('[role=alert]').exists()).toBe(true)
      let finish: () => void
      decode.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = () => resolve(image)
          }),
      )
      await upload([255, 216, 255])
      await flushPromises()
      await click('Clear')
      finish()
      await flushPromises()
      expect(ctx.drawImage).not.toHaveBeenCalled()
      await upload([255, 216, 255])
      await flushPromises()
      expect(ctx.drawImage).toHaveBeenCalledWith(image, 0, 37.5, 900, 225)
      await click('Confirm signature')
      await flushPromises()
      expect(form.values.sign).toBe(png)
      form.query('sign').take().setPattern('readPretty')
      await flushPromises()
      expect(view.find('img').exists()).toBe(true)
      expect(view.find('canvas').exists()).toBe(false)
    } finally {
      dispose()
    }
  })
})

describe('RichText', () => {
  const unsafe =
    '<p style="color:red" onclick="alert(1)">Hello <strong>world</strong><script>alert(1)</script><img src="bad"><a href="javascript:alert(1)">bad</a><a href="https://example.org/">safe</a></p>'
  const rich = (settings = {}, pattern = 'editable') =>
    field('RichText', 'body', {
      props: {
        type: 'string',
        title: 'Body',
        required: true,
        'x-pattern': pattern,
        'x-component-props': settings,
      },
    })
  test.each(['readPretty', 'readOnly', 'disabled'])(
    'filters HTML without mounting the editor for %s',
    (pattern) => {
      const { view } = renderExport([rich({}, pattern)], {
        initialValues: { body: unsafe },
      })
      try {
        expect(
          view
            .find('.ProseMirror,button,script,img,p[style],[onclick]')
            .exists(),
        ).toBe(false)
        expect(view.get('strong').text()).toBe('world')
        expect(view.findAll('a[href]')).toHaveLength(1)
        expect(view.get('a[href]').attributes('href')).toBe(
          'https://example.org/',
        )
      } finally {
        view.unmount()
      }
    },
  )
  test('preserves sanitized content and reports the missing editor in editable mode', async () => {
    const { view, form } = renderExport([rich()], {
      initialValues: { body: unsafe },
    })
    try {
      await flushPromises()
      expect(view.get('[role="alert"]').text()).toBe('Editor unavailable')
      expect(view.get('strong').text()).toBe('world')
      expect(view.find('.ProseMirror,script,img,[onclick]').exists()).toBe(
        false,
      )
      expect(form.values.body).toBe(unsafe)
    } finally {
      view.unmount()
    }
  })
})

describe('MediaUpload', () => {
  function setup(settings = {}) {
    let id = 0
    const revoke = vi.fn()
    class LocalURL extends URL {
      static createObjectURL = () => 'blob:test-' + ++id
      static revokeObjectURL = revoke
    }
    vi.stubGlobal('URL', LocalURL)
    const sent: {
      body: FormData
      finish: () => void
      abort: ReturnType<typeof vi.fn>
    }[] = []
    vi.stubGlobal(
      'XMLHttpRequest',
      class {
        upload = {}
        status = 200
        responseText = '{"url":"https://example.org/cropped.png"}'
        onload: () => void
        open = vi.fn()
        abort = vi.fn()
        send(body: FormData) {
          sent.push({ body, finish: () => this.onload(), abort: this.abort })
        }
      },
    )
    const { view, form } = renderExport(
      [
        field('MediaUpload', 'files', {
          props: { type: 'array', 'x-component-props': settings },
        }),
      ],
      {},
      {},
      { trusted: true },
    )
    async function select(...files: File[]) {
      const input = view.get('input[type=file]')
      Object.defineProperty(input.element, 'files', {
        value: files,
        configurable: true,
      })
      await input.trigger('change')
    }
    const click = (label: string) =>
      view
        .findAll('button')
        .find((b) => b.text() === label)
        .trigger('click')
    const image = new File(['original'], 'photo.png', { type: 'image/png' })
    const note = new File(['note'], 'note.txt', { type: 'text/plain' })
    return {
      view,
      form,
      revoke,
      sent,
      select,
      click,
      image,
      note,
      dispose: () => {
        view.unmount()
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
      },
    }
  }
  test('reviews, crops and sends only the confirmed file through multipart Upload', async () => {
    const { view, form, revoke, sent, select, click, image, dispose } = setup({
      action: '/upload',
      name: 'attachment',
      aspectRatio: 1,
    })
    try {
      const drawImage = vi.fn()
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
        drawImage,
      } as any)
      vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) =>
        cb(new Blob(['crop'], { type: 'image/png' })),
      )
      await select(image)
      expect(sent).toHaveLength(0)
      expect(form.values.files?.length || 0).toBe(0)
      await expect(form.validate()).rejects.toBeTruthy()
      await click('Crop')
      const img = view.get('section img')
      Object.defineProperties(img.element, {
        naturalWidth: { value: 800 },
        naturalHeight: { value: 600 },
      })
      await img.trigger('load')
      await view.get('input[aria-label=Zoom]').setValue('2')
      await click('Apply crop')
      expect(drawImage).toHaveBeenCalledWith(
        img.element,
        250,
        150,
        300,
        300,
        0,
        0,
        300,
        300,
      )
      expect(revoke).toHaveBeenCalledWith('blob:test-1')
      expect(sent).toHaveLength(0)
      await click('Upload')
      expect(sent).toHaveLength(1)
      expect(sent[0].body.get('attachment')).toMatchObject({
        name: 'photo.png',
        size: 4,
        type: 'image/png',
      })
      expect(
        form.values.files[0][Symbol.for('formivue.upload.file')].size,
      ).toBe(4)
      expect(form.values.files[0].status).toBe('uploading')
      await expect(form.validate()).rejects.toBeTruthy()
      sent[0].finish()
      await flushPromises()
      expect(form.values.files[0]).toMatchObject({
        url: 'https://example.org/cropped.png',
        status: 'done',
      })
      expect(view.find('button[aria-label="Preview photo.png"]').exists()).toBe(
        true,
      )
      await form.validate()
    } finally {
      dispose()
    }
  })
  test('validates, reorders, cancels and resets local selections without uploading', async () => {
    const { view, form, revoke, sent, select, click, image, note, dispose } =
      setup({ accept: 'image/*,.txt', maxCount: 2, maxSize: 1 })
    try {
      await select(new File(['x'], 'bad.exe'))
      expect(view.get('[role=alert]').text()).toContain('bad.exe')
      await select(new File([new Uint8Array(1048577)], 'large.txt'))
      expect(view.get('[role=alert]').text()).toContain('large.txt')
      await select(image, note)
      await select(note)
      expect(view.get('[role=alert]').text()).toContain('Too many')
      await click('Discard all')
      expect(revoke).toHaveBeenCalledWith('blob:test-1')
      await select(image, note)
      await view
        .get('button[aria-label="Move earlier note.txt"]')
        .trigger('click')
      await click('Add files')
      expect(form.values.files[0][Symbol.for('formivue.upload.file')]).toBe(
        note,
      )
      expect(
        JSON.parse(JSON.stringify(form.values.files))[0][
          Symbol.for('formivue.upload.file')
        ],
      ).toBeUndefined()
      expect(form.values.files.map((f) => f.name)).toEqual([
        'note.txt',
        'photo.png',
      ])
      expect(sent).toHaveLength(0)
      await form.reset()
      await flushPromises()
      await select(image)
      await form.reset()
      await flushPromises()
      expect(view.find('section').exists()).toBe(false)
      form.query('files').take().setPattern('readOnly')
      await vi.waitFor(() =>
        expect(view.find('input[type=file]').exists()).toBe(false),
      )
    } finally {
      dispose()
    }
  })
  test('cancels a removed request and ignores its late response', async () => {
    const { view, form, sent, select, click, image, dispose } = setup({
      action: '/upload',
    })
    try {
      await select(image)
      await click('Upload')
      await view.get('button[aria-label="Remove photo.png"]').trigger('click')
      expect(sent[0].abort).toHaveBeenCalled()
      sent[0].finish()
      await flushPromises()
      expect(form.values.files).toEqual([])
    } finally {
      dispose()
    }
  })
})

describe('Address', () => {
  const address = (settings = {}, required = false) =>
    field('Address', 'home', {
      props: { type: 'object', required, 'x-component-props': settings },
    })
  const match = {
    street: '8 avenue des Écoles',
    city: 'Nice',
    country: 'France',
    region: 'Sud',
    postalCode: '06000',
    latitude: 43.7,
    longitude: 7.27,
  }
  test('keeps structured manual input and validates required fields and coordinate pairs', async () => {
    const { form, view } = renderExport([address({}, true)])
    try {
      await expect(form.validate()).rejects.toBeTruthy()
      const input = (key: string) =>
        view.get('input[autocomplete="' + key + '"]')
      await input('address-line1').setValue(match.street)
      await input('postal-code').setValue(match.postalCode)
      await input('address-level2').setValue(match.city)
      await input('country-name').setValue(match.country)
      expect(form.values.home.postalCode).toBe('06000')
      await form.validate()
      await view.get('input[aria-label=Latitude]').setValue('0')
      await expect(form.validate()).rejects.toBeTruthy()
      await view.get('input[aria-label=Longitude]').setValue('181')
      await expect(form.validate()).rejects.toBeTruthy()
      await view.get('input[aria-label=Longitude]').setValue('0')
      await form.validate()
      form.query('home').take().setPattern('readPretty')
      await vi.waitFor(() => expect(view.text()).toContain('06000 Nice'))
      expect(view.text()).toContain('0, 0')
      expect(view.find('input').exists()).toBe(false)
    } finally {
      view.unmount()
    }
  })
  test('selects by keyboard, ignores superseded lookups and clears stale coordinates', async () => {
    let finish: (items: (typeof match)[]) => void
    const previous = new Promise<(typeof match)[]>(
      (resolve) => (finish = resolve),
    )
    const lookup = vi
      .fn<AddressProvider>()
      .mockReturnValueOnce(previous)
      .mockResolvedValue([
        { ...match, label: 'Écoles, Nice', extra: 'ignored' },
        match,
      ])
    const unused = vi.fn()
    const { form, view } = renderExport(
      [address({ provider: 'local', debounce: 0, maxResults: 1 })],
      {},
      {},
      { addresses: { default: unused, local: lookup } },
    )
    try {
      const street = view.get('input[role=combobox]')
      await street.setValue('Ni')
      expect(lookup).not.toHaveBeenCalled()
      await street.setValue('Nic')
      await vi.waitFor(() => expect(lookup).toHaveBeenCalledTimes(1))
      await street.setValue('Nice')
      await vi.waitFor(() =>
        expect(view.findAll('[role=option]')).toHaveLength(1),
      )
      expect(unused).not.toHaveBeenCalled()
      expect(lookup.mock.calls[0][0].signal.aborted).toBe(true)
      expect(lookup.mock.calls[1][0]).toMatchObject({
        query: 'Nice',
        field: 'home',
      })
      finish([{ ...match, city: 'Old' }])
      await flushPromises()
      await street.trigger('keydown', { key: 'ArrowDown' })
      await street.trigger('keydown', { key: 'Enter' })
      expect(form.values.home).toEqual(match)
      await view.get('input[autocomplete=address-line2]').setValue('A')
      expect(form.values.home.latitude).toBe(43.7)
      await view.get('input[autocomplete=address-level2]').setValue('Paris')
      expect(form.values.home.latitude).toBeUndefined()
      expect(form.values.home.longitude).toBeUndefined()
    } finally {
      view.unmount()
    }
  })
  test('leaves the typed address intact when lookup fails', async () => {
    const { form, view } = renderExport(
      [address({ debounce: 0 })],
      {},
      {},
      {
        addresses: {
          default: async () => {
            throw new Error('offline')
          },
        },
      },
    )
    try {
      await view.get('input[role=combobox]').setValue('Main Street')
      await vi.waitFor(() =>
        expect(view.text()).toContain('Search unavailable'),
      )
      await view.get('input[autocomplete=address-level2]').setValue('London')
      expect(form.values.home).toEqual({
        street: 'Main Street',
        city: 'London',
      })
    } finally {
      view.unmount()
    }
  })
  test('requests location on demand only and discards late positions', async () => {
    const getCurrentPosition = vi.fn()
    const descriptor = Object.getOwnPropertyDescriptor(navigator, 'geolocation')
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    })
    const { form, view } = renderExport([address({ allowGeolocation: true })])
    try {
      expect(getCurrentPosition).not.toHaveBeenCalled()
      await view.get('button').trigger('click')
      getCurrentPosition.mock.calls[0][1]()
      await flushPromises()
      expect(view.get('[role=alert]').text()).toContain('unavailable')
      await view.get('button').trigger('click')
      await view.get('input[autocomplete=address-line1]').setValue('Local')
      getCurrentPosition.mock.calls[1][0]({ coords: match })
      expect(form.values.home).toEqual({ street: 'Local' })
      await view.get('button').trigger('click')
      getCurrentPosition.mock.calls[2][0]({ coords: match })
      await flushPromises()
      expect(form.values.home).toEqual({
        street: 'Local',
        latitude: 43.7,
        longitude: 7.27,
      })
    } finally {
      view.unmount()
      if (descriptor)
        Object.defineProperty(navigator, 'geolocation', descriptor)
      else Reflect.deleteProperty(navigator, 'geolocation')
    }
  })
})

test('Address can hide coordinates, switch providers and cancel lookups on reset', async () => {
  const provider = vi.fn<AddressProvider>().mockResolvedValue([
    {
      street: 'Another street',
      region: 'North',
      latitude: 10,
      longitude: 10,
    },
  ])
  const { view, form } = renderExport(
    [
      field('Address', 'home', {
        props: {
          type: 'object',
          'x-component-props': {
            autocomplete: false,
            debounce: 0,
            showCoordinates: false,
            showRegion: false,
            allowGeolocation: true,
          },
        },
      }),
    ],
    {},
    {},
    { addresses: { alternate: provider } },
  )
  try {
    expect(view.find('button').exists()).toBe(false)
    expect(view.find('[role=combobox]').exists()).toBe(false)
    form
      .query('home')
      .take()
      .setComponentProps({ autocomplete: true, provider: 'alternate' })
    await vi.waitFor(() =>
      expect(view.find('[role=combobox]').exists()).toBe(true),
    )
    await view.get('[role=combobox]').setValue('Another')
    await vi.waitFor(() =>
      expect(view.find('[role=option]').exists()).toBe(true),
    )
    await view.get('[role=option]').trigger('click')
    expect(form.values.home).toEqual({ street: 'Another street' })
    await view.get('[role=combobox]').setValue('Again')
    await vi.waitFor(() => expect(provider).toHaveBeenCalledTimes(2))
    await form.reset()
    await flushPromises()
    expect(provider.mock.calls[1][0].signal.aborted).toBe(true)
    expect(view.find('[role=option]').exists()).toBe(false)
  } finally {
    view.unmount()
  }
})

test('grouped headers retain the right leaf when pinning, filtering and opening details', async () => {
  const { view } = renderExport([
    field('DataTable', 'sales', {
      props: {
        'x-component-props': {
          columns: [
            { key: 'code', title: 'Code' },
            {
              title: 'Sales',
              children: [
                {
                  title: 'Branch',
                  children: [
                    {
                      key: 'team',
                      title: 'Team',
                      fixed: 'left',
                      filterable: true,
                    },
                    { key: 'amount', title: 'Amount' },
                  ],
                },
                { key: 'note', title: 'Note', detail: true },
              ],
            },
          ],
          rows: [
            { id: 1, team: 'West', amount: 3, code: 'A', note: 'First' },
            { id: 2, team: 'East', amount: 2, code: 'B', note: 'Second' },
          ],
        },
      },
    }),
  ])
  try {
    expect(view.findAll('thead tr')).toHaveLength(3)
    expect(
      view.get('thead tr:first-child th[scope=col]').attributes('rowspan'),
    ).toBe('3')
    expect(view.get('tbody td').attributes('style')).toContain('sticky')
    await view.get('th input').setValue('East')
    expect(view.get('tbody').text()).toContain('EastB2')
    await view.get('td button').trigger('click')
    expect(view.get('dd').text()).toBe('Second')
  } finally {
    view.unmount()
  }
})

test.each(['Stepper', 'Questionnaire'])(
  'serialized %s buttons validate navigation and cannot act outside the enclosing flow',
  async (component) => {
    const button = (name: string, type: string, step?: string) =>
      field('Button', name, {
        props: {
          'x-actions': {
            version: 1,
            events: { click: [{ id: name, type, ...(step ? { step } : {}) }] },
          },
        },
      })
    const tree = new TreeNode({
      componentName: 'Form',
      children: [
        button('outside', 'flow.next'),
        field(component, 'survey', {
          children: [
            field(component + 'Step', 'start', {
              children: [input('email', 'Email'), button('next', 'flow.next')],
            }),
            field(component + 'Step', 'summary', {
              children: [
                button('back', 'flow.previous'),
                button('jump', 'flow.goTo', 'start'),
              ],
            }),
          ],
        }),
      ],
    })
    const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm()
    const view = mount(() =>
      h(FormProvider, { form }, () =>
        h(FormActionProvider, {}, () =>
          h(SchemaField, { schema: exported.schema }),
        ),
      ),
    )
    const click = async (i: number) => {
      await view.findAll('[data-action-button]')[i].trigger('click')
      await flushPromises()
    }
    try {
      await flushPromises()
      expect(
        view.findAll('[data-action-button]')[0].attributes('disabled'),
      ).toBeDefined()
      await click(1)
      expect(view.get('h3').text()).toBe('start')
      await view.get('input').setValue('user@example.test')
      await click(1)
      expect(view.get('h3').text()).toBe('summary')
      await click(2)
      expect(view.get('h3').text()).toBe('start')
      await click(1)
      await click(3)
      expect(view.get('h3').text()).toBe('start')
      expect(view.get('input').element.value).toBe('user@example.test')
    } finally {
      view.unmount()
    }
  },
)
