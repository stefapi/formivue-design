import { afterEach, describe, expect, test, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { DOMWrapper, mount } from '@vue/test-utils'
import { createForm } from '@formivue/core'
import { FormProvider } from '@formivue/vue'
import { GlobalRegistry } from '@formivue-design/core'
import { SchemaField } from '@formivue-design/vue-settings-form'
import { ValidatorSetter } from '../index'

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

const mountSetter = (value: any) => {
  const form = createForm({ values: { 'x-validator': value } })
  const wrapper = register(
    mount(
      defineComponent({
        setup() {
          return () =>
            h(
              FormProvider as any,
              { form },
              {
                default: () =>
                  h(SchemaField as any, {
                    schema: {
                      type: 'object',
                      properties: {
                        'x-validator': {
                          type: 'array',
                          'x-component': 'ValidatorSetter',
                        },
                      },
                    },
                    components: { ValidatorSetter },
                  }),
              },
            )
        },
      }) as any,
      { attachTo: document.body },
    ),
  )
  return { wrapper, form }
}

const body = () => new DOMWrapper(document.body)
async function show() {
  await body().get('[data-validator-trigger]').trigger('click')
  await vi.waitFor(() =>
    expect(body().find('[data-validator-dialog]').exists()).toBe(true),
  )
  return body().get('[data-validator-dialog]')
}
describe('ValidatorSetter', () => {
  test('Base : Select des formats (options ValidatorFormats, valeur/onChange)', async () => {
    const { form } = mountSetter('url')
    await nextTick()
    await delay(50)
    // placeholder ou valeur sélectionnée ; options = formats d'ère
    const trigger = document.body.querySelector(
      '[role="combobox"]',
    ) as HTMLElement
    expect(trigger).toBeTruthy()
    // valeur string d'ère (format simple) → label résolu
    expect(trigger.textContent).toContain('URL')
    // ouverture reka : pointerdown (leçon phase 2)
    trigger.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    await delay(100)
    const options = [
      ...document.body.querySelectorAll('[role="option"]'),
    ] as HTMLElement[]
    expect(options.map((o) => o.textContent)).toContain('Email')
    const email = options.find((o) => o.textContent === 'Email')!
    email.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    email.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    await nextTick()
    await delay(200)
    // write-through : le format sélectionné écrit dans form.values
    expect((form.values as any)['x-validator']).toBe('email')
  })

  test('keeps edits local and applies the trigger, format, bounds and message together', async () => {
    const { form } = mountSetter([])
    const dialog = await show()
    const apply = () => dialog.get('footer button:last-child')
    expect(apply().attributes('disabled')).toBeDefined()
    await dialog.get('select[id$=format]').setValue('email')
    await dialog.get('select[id$=triggerType]').setValue('onBlur')
    await dialog.get('textarea').setValue('Invalid email')
    await dialog.get('input[id$=min]').setValue('5')
    await dialog.get('input[id$=max]').setValue('2')
    expect(dialog.get('[role=alert]').text()).toContain('minimum')
    expect(apply().attributes('disabled')).toBeDefined()
    await dialog.get('input[id$=max]').setValue('50')
    expect(form.values['x-validator']).toEqual([])
    await apply().trigger('click')
    expect(form.values['x-validator']).toEqual([
      {
        format: 'email',
        triggerType: 'onBlur',
        min: 5,
        max: 50,
        message: 'Invalid email',
      },
    ])
  })

  test('keeps custom settings and shorthand attached when moving or removing rules', async () => {
    const { form } = mountSetter(['url', { min: 0, extra: 'keep' }])
    expect(body().find('[role=combobox]').exists()).toBe(false)
    const dialog = await show()
    await dialog.get('[data-validator-add]').trigger('click')
    await dialog.get('input[type=checkbox]').setValue(true)
    await dialog.findAll('[data-validator-action=moveUp]')[2].trigger('click')
    await dialog.get('[data-validator-action=remove]').trigger('click')
    await dialog.get('footer button:last-child').trigger('click')
    expect(form.values['x-validator']).toEqual([
      { required: true },
      { min: 0, extra: 'keep' },
    ])
  })

  test('cancels without replacing a simple format', async () => {
    const { form } = mountSetter('url')
    const dialog = await show()
    await dialog.get('select[id$=format]').setValue('email')
    await dialog.get('footer button').trigger('click')
    expect(form.values['x-validator']).toBe('url')
  })

  test('preserves the expression delimiters and catches invalid patterns', async () => {
    const { form } = mountSetter([{ validator: '{{check}}' }])
    const dialog = await show()
    const code = dialog.get<HTMLTextAreaElement>(
      'textarea[aria-label="Custom validator"]',
    )
    expect(code.element.value).toBe('check')
    await code.setValue('checkCity')
    const pattern = dialog.get('input[id$=pattern]')
    await pattern.setValue('[')
    expect(dialog.get('[role=alert]').text()).toContain('regular expression')
    await pattern.setValue('^[A-Z]+$')
    await dialog.get('footer button:last-child').trigger('click')
    expect(form.values['x-validator']).toEqual([
      { validator: '{{checkCity}}', pattern: '^[A-Z]+$' },
    ])
  })

  test('removes the last rule explicitly', async () => {
    const { form } = mountSetter([{ format: 'url' }])
    const dialog = await show()
    await dialog.get('[data-validator-action=remove]').trigger('click')
    expect(form.values['x-validator']).toEqual([{ format: 'url' }])
    await dialog.get('footer button:last-child').trigger('click')
    expect(form.values['x-validator']).toEqual([])
  })
})
