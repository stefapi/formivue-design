import { expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createBehavior, GlobalRegistry, TreeNode } from '@formivue-design/core'
import { ResizeHandler } from '../widgets/AuxToolWidget/ResizeHandler'

test('keyboard handles use material steps and ignore unsupported axes', async () => {
  const behavior = createBehavior({
    name: 'ResizeTest',
    selector: 'ResizeTest',
    designerProps: {
      resizable: {
        width(node) {
          return {
            plus: () => (node.props.width += 2),
            minus: () => (node.props.width -= 2),
          }
        },
      },
    },
  })
  GlobalRegistry.registerDesignerBehaviors([{ Behavior: behavior } as any])
  const root = new TreeNode({
    componentName: 'Form',
    children: [{ componentName: 'ResizeTest', props: { width: 4 } }],
  })
  const node = root.children[0]
  const snapshot = vi.spyOn(node, 'takeSnapshot')
  const wrapper = mount(ResizeHandler, { props: { node } })
  try {
    expect(wrapper.findAll('[tabindex="0"]')).toHaveLength(2)
    const handle = wrapper.get('.right-center')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(node.props.width).toBe(6)
    await handle.trigger('keydown', { key: 'ArrowLeft' })
    await handle.trigger('keydown', { key: 'ArrowUp' })
    expect(node.props.width).toBe(4)
    expect(snapshot).toHaveBeenCalledTimes(2)
  } finally {
    wrapper.unmount()
  }
})
