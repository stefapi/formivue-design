import { expect, test, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { createDesigner } from '@formivue-design/core'
import { ComponentTreeWidget, Designer, Workspace } from '@formivue-design/vue'
import { transformToTreeNode } from '@formivue-design/formivue-transformer'
import {
  Form,
  Field,
  Card,
  FormGrid,
  FormTab,
  FormCollapse,
  Input,
} from '@formivue-design/formivue-vue'
import { PreviewWidget, ImportedActionsKey } from '../widgets/PreviewWidget'

test.each([false, true])(
  'preview applies the canvas render policy with trusted=%s',
  (trusted) => {
    const engine = createDesigner({ rootComponentName: 'Form' })
    const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
    tree.from({
      componentName: 'Form',
      props: { action: '/submit', 'aria-label': 'Account' },
      children: [
        {
          componentName: 'Field',
          props: {
            type: 'void',
            'x-component': 'FormLayout',
            'x-component-props': { tag: 'section', 'data-section': 'details' },
          },
        },
      ],
    })
    const preview = mount(PreviewWidget, { props: { tree, trusted } })
    try {
      const form = preview.get('form')
      expect(form.attributes('aria-label')).toBe('Account')
      expect(form.attributes('action')).toBe(trusted ? '/submit' : undefined)
      expect(form.get('section').attributes('data-section')).toBe('details')
    } finally {
      preview.unmount()
      engine.unmount()
    }
  },
)

test('Carte, Grille, Onglets et Accordéon gardent les styles du canevas en aperçu', async () => {
  const field = { type: 'string', 'x-component': 'Input' }
  const fields = () => ({ first: { ...field }, second: { ...field } })
  const paneStyle = { display: 'flex', gap: '12px', padding: '7px' }
  const style = { display: 'inline-block', width: '145px' }
  const structure = (component: string, properties: object, props = {}) => ({
    type: 'void',
    'x-component': component,
    'x-designable-id': component,
    'x-component-props': { style, ...props },
    properties,
  })
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          card: structure('Card', fields(), { title: 'Carte' }),
          grid: structure('FormGrid', {
            first: structure('FormGrid.GridColumn', { gridFirst: field }),
            second: {
              ...structure('FormGrid.GridColumn', { gridSecond: field }),
              'x-designable-id': 'grid-second-column',
            },
          }),
          tabs: structure('FormTab', {
            tab: structure('FormTab.TabPane', fields(), {
              tab: 'Onglet',
              style: paneStyle,
            }),
          }),
          collapse: structure(
            'FormCollapse',
            {
              panel: structure('FormCollapse.CollapsePanel', fields(), {
                header: 'Panneau',
                style: paneStyle,
              }),
            },
            { defaultOpenKeys: ['panel'] },
          ),
        },
      } as any,
    }),
  )
  const canvas = mount(
    defineComponent({
      setup: () => () =>
        h(Designer, { engine }, () =>
          h(Workspace, { id: 'form' }, () =>
            h(ComponentTreeWidget, {
              components: {
                Form,
                Field,
                Card,
                FormGrid,
                FormTab,
                FormCollapse,
                Input,
              },
            }),
          ),
        ),
    }),
    { attachTo: document.body },
  )
  const preview = mount(PreviewWidget, {
    props: { tree },
    attachTo: document.body,
  })
  try {
    for (const wrapper of [canvas, preview]) {
      const form = wrapper.get('form').element
      const root =
        (form.firstElementChild as HTMLElement).style.display === 'contents'
          ? form.firstElementChild
          : form
      const components = Array.from(root.children) as HTMLElement[]
      expect(components).toHaveLength(4)
      for (const component of components) {
        expect(component.style.display).toBe('inline-block')
        expect(component.querySelectorAll('input')).toHaveLength(2)
      }
      expect(components[0].querySelector('[data-slot=card-footer]')).toBeNull()
      for (const component of components.slice(2)) {
        const pane = component.querySelector<HTMLElement>(
          '[style*="gap: 12px"]',
        )
        expect(pane?.style.padding).toBe('7px')
        expect(pane?.querySelectorAll('input')).toHaveLength(2)
      }
    }
  } finally {
    canvas.unmount()
    preview.unmount()
    engine.unmount()
  }
})

test('preview runs local buttons, translates labels and reports simulated delivery', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from({
    componentName: 'Form',
    props: { i18n: { defaultLocale: 'fr', locales: ['fr', 'es'] } },
    children: [
      {
        componentName: 'Field',
        props: {
          name: 'city',
          type: 'string',
          'x-component': 'Input',
          default: 'Paris',
        },
      },
      {
        componentName: 'Field',
        props: {
          name: 'send',
          type: 'void',
          'x-component': 'Submit',
          'x-component-props': { label: 'Envoyer la demande' },
          'x-i18n': { es: { props: { label: 'Enviar solicitud' } } },
        },
      },
      {
        componentName: 'Field',
        props: { name: 'undo', type: 'void', 'x-component': 'Reset' },
      },
    ],
  })
  const view = mount(PreviewWidget, {
    props: { tree, studioPreview: true, canvasOptions: {} },
  })
  try {
    await flushPromises()
    const submit = view.get('[data-action-button="Submit"]')
    expect(submit.text()).toBe('Envoyer la demande')
    await view.get('input').setValue('Lyon')
    await submit.trigger('click')
    await flushPromises()
    expect(view.get('[role="status"]').text()).toContain('Envoi simulé')
    await view.get('button[lang="es"]').trigger('click')
    await flushPromises()
    expect(view.get('[data-action-button="Submit"]').text()).toBe(
      'Enviar solicitud',
    )
    expect(view.get('[role="status"]').text()).toContain('Envío simulado')
    expect(view.get('input').element.value).toBe('Lyon')
    const reset = view.get('[data-action-button="Reset"]')
    expect(reset.text()).toBe('Restablecer')
    await reset.trigger('click')
    await flushPromises()
    expect(view.get('input').element.value).toBe('Paris')
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('focus action targets a field in the current preview only', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        id: '7c1typ123ab',
        props: {
          type: 'string',

          'x-component': 'Input',
          'x-decorator': 'FormItem',
        },
      },
      {
        componentName: 'Field',
        props: {
          type: 'void',
          'x-component': 'Button',
          'x-actions': {
            version: 1,
            events: {
              click: [
                { id: 'focus', type: 'field.focus', field: '7c1typ123ab' },
              ],
            },
          },
        },
      },
    ],
  })
  const other = document.createElement('input')
  other.id = '7c1typ123ab'
  document.body.append(other)
  const view = mount(PreviewWidget, {
    props: { tree },
    attachTo: document.body,
  })
  try {
    await flushPromises()
    await view.get('[data-action-button]').trigger('click')
    await flushPromises()
    expect(document.activeElement === view.get('input').element).toBe(true)
  } finally {
    view.unmount()
    engine.unmount()
    other.remove()
  }
})

test('a button mounted first runs a named reaction then uses the dry rule result to decide whether to apply it', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: {
          type: 'void',
          'x-component': 'Button',
          'x-actions': {
            version: 1,
            events: {
              click: [
                {
                  id: 'prepare',
                  type: 'reaction.run',
                  field: 'stage',
                  reaction: 'ready',
                },
                { id: 'verify', type: 'rules.evaluate', rule: 'approve' },
                {
                  id: 'branch',
                  type: 'condition',
                  when: {
                    kind: 'ref',
                    scope: 'results',
                    path: 'verify.data.matched',
                  },
                  then: [
                    { id: 'commit', type: 'rules.apply', rule: 'approve' },
                  ],
                },
              ],
            },
          },
        },
      },
      {
        componentName: 'Field',
        props: {
          name: 'stage',
          type: 'string',
          'x-component': 'Input',
          'x-declarative-reactions': {
            version: 1,
            entries: [
              {
                id: 'ready',
                mode: 'manual',
                reaction: {
                  dependencies: [],
                  fulfill: [
                    {
                      property: 'value',
                      value: { kind: 'literal', value: 'ready' },
                    },
                  ],
                },
              },
            ],
          },
        },
      },
      {
        componentName: 'Field',
        props: { name: 'status', type: 'string', 'x-component': 'Input' },
      },
    ],
  })
  const view = mount(PreviewWidget, {
    props: {
      tree,
      rules: {
        version: '1.0',
        rules: [
          {
            id: 'approve',
            name: 'Approve',
            mode: 'manual',
            when: { field: 'stage', operator: 'eq', value: 'ready' },
            then: [{ action: 'setValue', target: 'status', value: 'approved' }],
          },
        ],
      },
    },
  })
  try {
    await flushPromises()
    const values = () =>
      view.findAll('input').map((input) => input.element.value)
    expect(values()).toEqual(['', ''])
    expect(
      view.get('[data-action-button]').attributes('disabled'),
    ).toBeUndefined()
    await view.get('[data-action-button]').trigger('click')
    await flushPromises()
    expect(values()).toEqual(['ready', 'approved'])
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('preview reports a dry rule result without applying its effects', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: { name: 'note', type: 'string', 'x-component': 'Input' },
      },
      {
        componentName: 'Field',
        props: {
          type: 'void',
          'x-component': 'Button',
          'x-actions': {
            version: 1,
            events: {
              click: [{ id: 'dry', type: 'rules.evaluate', rule: 'approve' }],
            },
          },
        },
      },
    ],
  })
  const view = mount(PreviewWidget, {
    props: {
      tree,
      rules: {
        version: '1.0',
        rules: [
          {
            id: 'approve',
            name: 'Approve',
            mode: 'manual',
            when: { always: true },
            then: [{ action: 'setValue', target: 'note', value: 'approved' }],
          },
        ],
      },
    },
  })
  try {
    await view.get('[data-action-button]').trigger('click')
    await flushPromises()
    expect(
      view.get('[data-action-status]').attributes('data-action-status'),
    ).toBe('ruleMatch')
    expect(view.get('input').element.value).toBe('')
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('preview serializes confirmation dialogs and respects a custom error message without announcing generic success', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace().operation
  tree.from({
    componentName: 'Form',
    children: ['A', 'B'].map((name) => ({
      componentName: 'Field',
      props: {
        name,
        type: 'void',
        'x-component': 'Button',
        'x-actions': {
          version: 1,
          events: {
            click: [
              { id: 'ask', type: 'ui.confirm', message: 'Send ' + name + '?' },
              {
                id: 'error',
                type: 'ui.notify',
                level: 'error',
                message: 'Review ' + name,
              },
            ],
          },
        },
      },
    })),
  })
  const view = mount(PreviewWidget, {
    props: { tree },
    attachTo: document.body,
  })
  try {
    await flushPromises()
    const buttons = view.findAll('[data-action-button]')
    await Promise.all(buttons.map((b) => b.trigger('click')))
    await flushPromises()
    const ask = () => document.querySelector('[data-action-confirm]')
    expect(document.querySelectorAll('[data-action-confirm]')).toHaveLength(1)
    expect(ask()?.textContent).toContain('Send A?')
    document.querySelector<HTMLButtonElement>('[data-action-accept]').click()
    await flushPromises()
    expect(ask()?.textContent).toContain('Send B?')
    document.querySelector<HTMLButtonElement>('[data-action-decline]').click()
    await flushPromises()
    expect(ask()).toBeNull()
    expect(view.get('[data-action-notice=error]').text()).toContain('Review A')
    expect(view.text()).not.toContain('Review B')
    expect(view.find('[data-action-status]').exists()).toBe(false)
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('imported button permissions stay outside the archive and reset even when JavaScript is trusted', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: { type: 'void', name: 'send', 'x-component': 'Submit' },
      },
    ],
  })
  const revision = ref(1)
  const confirm = vi
    .spyOn(window, 'confirm')
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(true)
  const view = mount(PreviewWidget, {
    props: { tree, trusted: true, studioPreview: true },
    global: { provide: { [ImportedActionsKey as symbol]: revision } },
  })
  try {
    await flushPromises()
    const disabled = () =>
      view.get('[data-action-button]').attributes('disabled') !== undefined
    const toggle = () =>
      view.get('[data-action-access] button').trigger('click')
    expect(disabled()).toBe(true)
    await toggle()
    expect(disabled()).toBe(true)
    await toggle()
    await flushPromises()
    expect(disabled()).toBe(false)
    revision.value++
    await flushPromises()
    expect(disabled()).toBe(true)
  } finally {
    confirm.mockRestore()
    view.unmount()
    engine.unmount()
  }
})
