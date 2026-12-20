import { defineComponent, h, ref, nextTick } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { expect, vi, test } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { createDesigner, TreeNode } from '@formivue-design/core'
import { Designer, Workspace, ComponentTreeWidget } from '@formivue-design/vue'
import {
  transformToSchema,
  transformToTreeNode,
  createFormDocument,
  splitFormSchema,
} from '@formivue-design/formivue-transformer'
import {
  Materials,
  FormActionProvider,
} from '@formivue-design/formivue-runtime'
import { Form, Field, Button, Submit, Reset, AllLocales, AllSchemas } from '../'

const buttons = { Button, Submit, Reset }
function tree() {
  return new TreeNode({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: {
          name: 'city',
          type: 'string',
          required: true,
          'x-component': 'Input',
        },
      },
      ...Object.values(buttons).map((component) =>
        component.Resource[0].node.children[0].serialize(),
      ),
    ],
  })
}
function exported() {
  return JSON.parse(JSON.stringify(transformToSchema(tree())))
}
test('palette buttons are independent void resources with localized controls and serializable actions', () => {
  const result = exported()
  const restored = transformToTreeNode(result)
  expect(JSON.parse(JSON.stringify(transformToSchema(restored)))).toEqual(
    result,
  )
  const docs = splitFormSchema(result)
  expect(Object.keys(docs.dataSchema.properties)).toEqual(['city'])
  for (const [index, name] of (
    ['Button', 'Submit', 'Reset'] as const
  ).entries()) {
    const node = docs.ui.nodes[index + 1]
    expect(node).toMatchObject({
      component: name,
      kind: 'void',
      field: { 'x-actions': { version: 1 } },
    })
    expect(node.bind).toBeUndefined()
    expect(Materials[name]).not.toHaveProperty('Behavior')
    for (const locale of ['en-US', 'fr-FR', 'es-ES']) {
      const settings = AllLocales[name][locale].settings['x-component-props']
      expect(Object.keys(settings).sort()).toEqual(
        Object.keys(AllSchemas[name].properties).sort(),
      )
      expect(settings.icon.dataSource.length).toEqual(
        AllSchemas[name].properties.icon.enum.length,
      )
    }
  }
})

test('inert canvas buttons stay selectable and retain style, icon and label', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const canvas = engine.workbench.ensureWorkspace({ id: 'form' }).operation.tree
  const source = tree()
  const child = source.children[2]
  child.props['x-component-props'] = {
    label: 'Confirmer',
    variant: 'danger',
    size: 'large',
    block: true,
    icon: 'Save',
    iconPosition: 'end',
  }
  canvas.from(source.serialize())
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(Designer, { engine }, () =>
          h(Workspace, { id: 'form' }, () =>
            h(ComponentTreeWidget, { components: { Form, Field, ...buttons } }),
          ),
        ),
    }),
  )
  try {
    await flushPromises()
    const button = view.get('[data-action-button="Submit"]')
    expect(button.attributes('data-designer-node-id')).toBe(child.id)
    expect(button.attributes('tabindex')).toBe('-1')
    expect(button.attributes('type')).toBe('button')
    expect(button.classes()).toEqual(
      expect.arrayContaining(['w-full', 'bg-destructive']),
    )
    expect(button.get('svg').classes()).toContain('order-last')
    expect(button.text()).toBe('Confirmer')
  } finally {
    view.unmount()
    engine.unmount()
  }
})

const { SchemaField } = createSchemaField({ components: Materials })
test('runs native activations once, blocks invalid and duplicate sends, and resets the form', async () => {
  const form = createForm({ initialValues: { city: 'Lyon' } })
  const { schema } = exported()
  const locale = ref('fr-FR')
  const result = vi.fn()
  let release!: () => void
  const wait = new Promise<void>((resolve) => {
    release = resolve
  })
  const options = { onSubmit: vi.fn(() => wait) }
  const native = vi.fn()
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form }, () =>
          h('form', { onSubmit: native, onReset: native }, [
            h(
              FormActionProvider,
              { options, locale: locale.value, onResult: result },
              () => h(SchemaField, { schema }),
            ),
          ]),
        ),
    }),
  )
  try {
    const [check, submit, reset] = view.findAll('button')
    expect([check.text(), submit.text(), reset.text()]).toEqual([
      'Vérifier',
      'Envoyer',
      'Réinitialiser',
    ])
    expect(submit.attributes('type')).toBe('submit')
    expect(reset.attributes('type')).toBe('reset')
    expect(submit.get('svg').attributes('aria-hidden')).toBe('true')
    form.setValuesIn('city', '')
    await check.trigger('click')
    await flushPromises()
    expect(form.invalid).toBe(true)
    await submit.trigger('click')
    await flushPromises()
    expect(options.onSubmit).not.toHaveBeenCalled()
    form.setValuesIn('city', 'Paris')
    locale.value = 'es'
    await nextTick()
    expect(submit.text()).toBe('Enviar')
    await submit.trigger('keydown', { key: 'Enter' })
    await submit.trigger('click', { detail: 0 })
    await flushPromises()
    expect(submit.attributes('aria-busy')).toBe('true')
    await submit.trigger('click')
    release()
    await flushPromises()
    expect(options.onSubmit).toHaveBeenCalledExactlyOnceWith(
      { city: 'Paris' },
      expect.anything(),
    )
    expect(submit.attributes('disabled')).toBeUndefined()
    await reset.trigger('click')
    await flushPromises()
    expect(form.values).toEqual({ city: 'Lyon' })
    expect(native).not.toHaveBeenCalled()
    expect(result).toHaveBeenCalledTimes(4)
  } finally {
    release()
    view.unmount()
  }
})

test('projects custom label translations and respects the explicit click sequence', async () => {
  const docs = splitFormSchema(exported())
  docs.data = { city: 'Lyon' }
  docs.ui.i18n = { defaultLocale: 'fr', locales: ['fr', 'en'] }
  const node = docs.ui.nodes[1]
  node.props = { label: 'Corriger', icon: 'none', variant: 'link' }
  node['x-i18n'] = { en: { props: { label: 'Fix' } } }
  node.field = {
    'x-actions': {
      version: 1,
      events: {
        click: [
          {
            id: 'change',
            type: 'field.setValue',
            field: 'city',
            value: { kind: 'literal', value: 'Madrid' },
          },
        ],
      },
    },
  }
  // A toolbar can precede its target field.
  docs.ui.nodes.unshift(docs.ui.nodes.splice(1, 1)[0])
  const session = createFormDocument(docs)
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form: session.form, retain: true }, () =>
          h(FormActionProvider, null, () =>
            h(SchemaField, { schema: session.schema }),
          ),
        ),
    }),
  )
  try {
    await flushPromises()
    const button = view.get('[data-action-button="Button"]')
    expect(button.text()).toBe('Corriger')
    expect(button.attributes('disabled')).toBeUndefined()
    expect(button.find('svg').exists()).toBe(false)
    expect(
      view.get('[data-action-button="Submit"]').attributes('disabled'),
    ).toBeDefined()
    session.setLocale('en')
    await flushPromises()
    expect(button.text()).toBe('Fix')
    await button.trigger('click')
    await flushPromises()
    expect(session.form.values.city).toBe('Madrid')
  } finally {
    view.unmount()
    session.dispose()
  }
})

test('a blur validation runs only when focus leaves and cannot submit the form', async () => {
  const source = tree()
  source.children[1].props['x-actions'] = {
    version: 1,
    events: { blur: [{ id: 'check', type: 'field.validate', field: 'city' }] },
  }
  source.children[2].props['x-actions'] = {
    version: 1,
    events: { blur: [{ id: 'send', type: 'form.submit' }] },
  }
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(source)))
  const form = createForm({ initialValues: { city: 'Lyon' } })
  const onResult = vi.fn()
  const onSubmit = vi.fn()
  const view = mount(FormProvider, {
    props: { form },
    slots: {
      default: () =>
        h(FormActionProvider, { options: { onSubmit }, onResult }, () =>
          h(SchemaField, { schema }),
        ),
    },
  })
  try {
    await flushPromises()
    const check = view.get('[data-action-button="Button"]')
    await check.trigger('click')
    expect(onResult).not.toHaveBeenCalled()
    await check.trigger('blur')
    await flushPromises()
    expect(onResult).toHaveBeenCalledOnce()
    expect(onResult.mock.calls[0][2]).toBe('field.validate')
    const submit = view.get('[data-action-button="Submit"]')
    expect(submit.attributes('disabled')).toBeDefined()
    await submit.trigger('blur')
    await flushPromises()
    expect(onSubmit).not.toHaveBeenCalled()
  } finally {
    view.unmount()
  }
})

function confirmView() {
  const form = createForm({ initialValues: { city: 'Lyon' } })
  const source = tree()
  source.children[2].props['x-actions'] = {
    version: 1,
    events: {
      click: [
        { id: 'ask', type: 'ui.confirm', message: 'Envoyer la demande ?' },
        { id: 'send', type: 'form.submit' },
        {
          id: 'done',
          type: 'ui.notify',
          level: 'success',
          message: '<b>Envoyée</b>',
        },
      ],
    },
  }
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(source)))
  const onSubmit = vi.fn()
  const onResult = vi.fn()
  const options = { onSubmit }
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form }, () =>
          h(FormActionProvider, { options, onResult, locale: 'fr' }, () =>
            h(SchemaField, { schema }),
          ),
        ),
    }),
    { attachTo: document.body },
  )
  const submit = view.get('[data-action-button="Submit"]')
  async function answer(ok: boolean) {
    const button = document.querySelector<HTMLButtonElement>(
      ok ? '[data-action-accept]' : '[data-action-decline]',
    )
    expect(button).toBeTruthy()
    button.click()
    await flushPromises()
  }
  return { form, submit, view, onSubmit, onResult, answer }
}
test('serialized submit waits for approval, allows retry after refusal and displays a dismissible safe notification', async () => {
  const { view, onSubmit, submit, answer } = confirmView()
  try {
    await submit.trigger('click')
    await flushPromises()
    expect(submit.attributes('data-action-state')).toBe('confirming')
    expect(
      document.querySelector('[data-action-confirm]')?.textContent,
    ).toContain('Envoyer la demande ?')
    expect(onSubmit).not.toHaveBeenCalled()
    await answer(false)
    expect(submit.attributes('data-action-state')).toBe('cancelled')
    expect(view.get('[data-action-notice=info]').text()).toContain('annulée')
    expect(onSubmit).not.toHaveBeenCalled()
    await submit.trigger('click')
    await flushPromises()
    await answer(true)
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(submit.attributes('data-action-state')).toBe('success')
    expect(view.find('[data-action-notice=info]').exists()).toBe(false)
    expect(view.get('[data-action-notice=success]').text()).toContain(
      '<b>Envoyée</b>',
    )
    expect(view.find('[data-action-notice] b').exists()).toBe(false)
    await view.get('[data-action-dismiss]').trigger('click')
    expect(view.find('[data-action-notice]').exists()).toBe(false)
  } finally {
    view.unmount()
  }
})
test('edits invalidate a pending confirmation, validation errors allow a fresh attempt and unmount closes the dialog', async () => {
  const { view, form, onSubmit, submit, answer } = confirmView()
  try {
    await submit.trigger('click')
    await flushPromises()
    form.setValuesIn('city', '')
    await flushPromises()
    expect(document.querySelector('[data-action-confirm]')).toBeNull()
    expect(submit.attributes('data-action-state')).toBe('stale')
    await submit.trigger('click')
    await flushPromises()
    await answer(true)
    expect(submit.attributes('data-action-state')).toBe('failed')
    expect(view.get('[role=alert]').text()).toContain('champs')
    expect(submit.attributes('disabled')).toBeUndefined()
    await submit.trigger('click')
    await flushPromises()
    expect(document.querySelector('[data-action-confirm]')).toBeTruthy()
  } finally {
    view.unmount()
  }
  await flushPromises()
  expect(document.querySelector('[data-action-confirm]')).toBeNull()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('two synchronous activations send once, hide submission exceptions and keep feedback local to the target', async () => {
  const { view, onSubmit, submit, answer, onResult } = confirmView()
  try {
    onSubmit.mockRejectedValueOnce(Error('secret transport detail'))
    const button = submit.element as HTMLButtonElement
    button.click()
    button.click()
    await flushPromises()
    expect(document.querySelectorAll('[data-action-confirm]')).toHaveLength(1)
    await answer(true)
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onResult).toHaveBeenCalledOnce()
    expect(view.get('[role=alert]').text()).toContain('reçue')
    expect(view.text()).not.toContain('secret')
    await view.get('[data-action-button=Button]').trigger('click')
    await flushPromises()
    expect(view.get('[role=alert]').text()).toContain('reçue')
    await submit.trigger('click')
    await flushPromises()
    expect(view.find('[role=alert]').exists()).toBe(false)
    await answer(true)
    expect(onSubmit).toHaveBeenCalledTimes(2)
    expect(submit.attributes('data-action-state')).toBe('success')
  } finally {
    view.unmount()
  }
})

test('exposes an accessible restriction reason and resets grants without replacing the schema', async () => {
  const form = createForm({ initialValues: { city: 'Paris' } })
  const { schema } = exported()
  const granted = ref(false)
  const onSubmit = vi.fn()
  const view = mount(FormProvider, {
    attachTo: document.body,
    props: { form },
    slots: {
      default: () =>
        h(
          FormActionProvider,
          {
            restricted: true,
            authorize: granted.value
              ? (step) => step.type === 'form.submit'
              : undefined,
            options: { onSubmit },
            locale: 'fr',
          },
          () => h(SchemaField, { schema }),
        ),
    },
  })
  try {
    await flushPromises()
    const submit = () => view.get('[data-action-button=Submit]')
    expect(submit().attributes('disabled')).toBeDefined()
    const reason = document.getElementById(
      submit().attributes('aria-describedby'),
    )
    expect(reason?.textContent).toContain('autorisé')
    await submit().trigger('click')
    expect(onSubmit).not.toHaveBeenCalled()
    granted.value = true
    await flushPromises()
    expect(submit().attributes('aria-describedby')).toBeUndefined()
    expect(
      view.get('[data-action-button=Reset]').attributes('disabled'),
    ).toBeDefined()
    await submit().trigger('click')
    await flushPromises()
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(
      view
        .findAll('[aria-live=polite]')
        .some((region) => region.text().includes('Succès')),
    ).toBe(true)
    granted.value = false
    await flushPromises()
    expect(submit().attributes('disabled')).toBeDefined()
  } finally {
    view.unmount()
  }
})
