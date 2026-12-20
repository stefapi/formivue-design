import type { WorkflowDocument } from '@formivue/workflow'
import { h } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { TreeNode } from '@formivue-design/core'
import {
  AdvancedMaterials,
  AdvancedPreviewFrame,
} from '@formivue-design/shadcn-advanced-runtime'
import { WorkflowSimulation } from '@formivue-design/workflow-builder'
import { PreviewWidget } from '../widgets/PreviewWidget'

test('workflow displays follow preview decisions and reset without becoming form values', async () => {
  const tree = new TreeNode({
    componentName: 'Form',
    children: ['Timeline', 'Result'].map((name) => ({
      componentName: 'Field',
      props: {
        name,
        type: 'void',
        'x-component': name,
        'x-component-props': { workflow: true },
      },
    })),
  })
  const doc = {
    version: '1.0' as const,
    name: 'Request',
    steps: [{ id: 'finance', name: 'Finance', role: 'manager' }],
  }
  const view = mount(PreviewWidget, {
    props: { tree, materials: AdvancedMaterials, frame: AdvancedPreviewFrame },
    slots: {
      footer: ({ onSnapshot, readValues }) =>
        h(WorkflowSimulation, {
          document: doc,
          onSnapshot,
          readValues: async () => {
            const data = await readValues()
            expect(data).toEqual({})
            return data
          },
        }),
    },
  })
  try {
    const result = () => view.get('section[role=status]')
    async function click(name: string) {
      await view
        .findAll('button')
        .find((b) => b.text() === name)!
        .trigger('click')
      await flushPromises()
    }
    await flushPromises()
    expect(result().text()).toBe('Draft')
    await click('Start workflow')
    expect(result().attributes('data-status')).toBe('pending')
    expect(view.get('section ol').text()).toContain('Submit')
    await click('Approve')
    expect(result().text()).toBe('Approved')
    expect(view.get('section ol').text()).toContain('Finance · Approve')
    await click('Restart')
    expect(result().text()).toBe('Draft')
    expect(view.find('section ol').exists()).toBe(false)
    await click('Start workflow')
    await click('Reject')
    expect(result().attributes('data-status')).toBe('rejected')
  } finally {
    view.unmount()
  }
})

test('restricted preview updates a reaction from published decisions and clears it on restart', async () => {
  const { projectPublication } = await import('../service/reaction-publication')
  const doc = {
    version: '1.0' as const,
    name: 'Review',
    steps: [{ id: 'finance', name: 'Finance', role: 'manager' }],
  }
  const actor = { kind: 'ref', scope: 'steps', path: 'finance.actor' }
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: {
          type: 'string',
          name: 'note',
          'x-component': 'Input',
          'x-declarative-reactions': {
            version: 1,
            entries: [
              {
                reaction: {
                  dependencies: [],
                  when: { kind: 'not', value: { kind: 'empty', value: actor } },
                  fulfill: [{ property: 'value', value: actor }],
                  otherwise: [
                    {
                      property: 'value',
                      value: { kind: 'literal', value: 'waiting' },
                    },
                  ],
                },
              },
            ],
          },
        },
      },
    ],
  })
  const view = mount(PreviewWidget, {
    props: { tree, trusted: false },
    slots: {
      footer: ({ publish, readValues }) =>
        h(WorkflowSimulation, {
          document: doc,
          readValues,
          onPublication: (data) =>
            publish(projectPublication(doc, undefined, data)),
        }),
    },
  })
  const click = async (label: string) => {
    await view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
    await flushPromises()
  }
  try {
    await flushPromises()
    const value = () => view.get<HTMLInputElement>('input').element.value
    expect(value()).toBe('waiting')
    await click('Start workflow')
    await click('Approve')
    expect(value()).toBe('manager')
    await click('Restart')
    expect(value()).toBe('waiting')
  } finally {
    view.unmount()
  }
})

test('button actions share the live approval instance and published timeline with the simulator', async () => {
  const doc: WorkflowDocument = {
    version: '2.0' as const,
    name: 'Review',
    steps: [
      { id: 'check', name: 'Check', kind: 'rule' as const, ref: 'budget' },
      { id: '01 – contrôle', name: 'Finance', role: 'manager' },
    ],
    transitions: [
      { from: null, on: 'submit' as const, to: 'check' },
      { from: 'check', on: 'success' as const, to: '01 – contrôle' },
    ],
  }
  const execute = vi.fn(
    async (_step: unknown, values: Record<string, unknown>) => ({
      ...values,
      checked: true,
    }),
  )
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: {
          name: 'reason',
          type: 'string',
          'x-component': 'Input',
          required: true,
        },
      },
      ...[
        { id: 'start', type: 'workflow.submit' },
        {
          id: 'approve',
          type: 'workflow.approve',
          step: '01 – contrôle',
          comment: { kind: 'ref', scope: 'field', path: 'reason' },
        },
        { id: 'sendAgain', type: 'workflow.resubmit' },
      ].map((step) => ({
        componentName: 'Field',
        props: {
          name: step.id,
          type: 'void',
          'x-component': 'Button',
          'x-actions': { version: 1, events: { click: [step] } },
        },
      })),
    ],
  })
  const view = mount(PreviewWidget, {
    props: { tree },
    slots: {
      footer: ({ onSnapshot, readValues, onActions }) =>
        h(WorkflowSimulation, {
          document: doc,
          execute,
          onActions,
          onSnapshot,
          readValues,
        }),
    },
  })
  const buttons = () => view.findAll('[data-action-button]')
  const click = async (i: number) => {
    await buttons()[i].trigger('click')
    await flushPromises()
  }
  try {
    await flushPromises()
    expect(buttons()[1].attributes('disabled')).toBeDefined()
    await click(0)
    expect(view.find('[data-status=pending]').exists()).toBe(false)
    await view.get('input').setValue('Approved amount')
    await click(0)
    expect(view.get('[data-status=pending]').text()).toContain('Finance')
    await view.get('[data-decision=return]').trigger('click')
    await flushPromises()
    expect(buttons()[0].attributes('disabled')).toBeDefined()
    await click(2)
    expect(execute).toHaveBeenCalledTimes(2)
    expect(buttons()[1].attributes('disabled')).toBeUndefined()
    await click(1)
    expect(view.find('[data-status=approved]').exists()).toBe(true)
    expect(view.get('[data-event=approve]').text()).toContain('Approved amount')
    expect(buttons()[1].attributes('disabled')).toBeDefined()
  } finally {
    view.unmount()
  }
})
