import { defineComponent, Fragment, h, type PropType } from 'vue'
import { useDesigner, usePrefix } from '../../hooks'
import { GlobalRegistry, TreeNode } from '@formivue-design/core'

export interface IResizeHandlerProps {
  node: TreeNode
}

export const ResizeHandler = defineComponent({
  name: 'ResizeHandler',
  props: {
    node: { type: Object as PropType<TreeNode>, required: true },
  },
  setup(props) {
    const designer = useDesigner()
    const prefix = usePrefix('aux-node-resize-handler')
    // structure d'ère (AuxToolWidget/styles.less) : poignées 10×10
    // absolues, cercle blanc bordé brand (token primary), cursor par
    // direction — les 8 variantes d'ère en utilitaires.
    const directionClass: Record<string, string> = {
      'left-center':
        '-translate-x-[calc(50%_+_1px)] -translate-y-1/2 cursor-ew-resize',
      'right-center':
        'translate-x-[calc(-50%_+_1px)] -translate-y-1/2 cursor-ew-resize',
      'center-top':
        '-translate-x-1/2 -translate-y-[calc(50%_+_1px)] cursor-ns-resize',
      'center-bottom':
        '-translate-x-1/2 translate-y-[calc(-50%_+_1px)] cursor-ns-resize',
      'left-top':
        'translate-x-[calc(-50%_+_1px)] translate-y-[calc(-50%_+_1px)] cursor-nwse-resize',
      'left-bottom': '-translate-x-1/2 -translate-y-1/2 cursor-nesw-resize',
      'right-bottom': '-translate-x-1/2 -translate-y-1/2 cursor-nwse-resize',
      'right-top': '-translate-x-1/2 -translate-y-1/2 cursor-nesw-resize',
    }
    const createHandler = (value: string) => {
      const horizontal = value.endsWith('-center')
      const vertical = value.startsWith('center-')
      const keyboard =
        horizontal || vertical
          ? {
              tabindex: 0,
              role: 'button',
              'aria-label': GlobalRegistry.getDesignerMessage(
                'tools.resize-' + value,
              ),
              onKeydown(event: KeyboardEvent) {
                if (event.altKey || event.ctrlKey || event.metaKey) return
                const plus = horizontal ? 'ArrowRight' : 'ArrowDown'
                const minus = horizontal ? 'ArrowLeft' : 'ArrowUp'
                const activate = event.key === 'Enter' || event.key === ' '
                if (!activate && event.key !== plus && event.key !== minus)
                  return
                event.preventDefault()
                event.stopPropagation()
                const node = props.node
                const axis = horizontal ? 'width' : 'height'
                const resize = node.designerProps.resizable?.[axis]
                if (!resize) return
                const step = resize(
                  node,
                  node.getValidElement() || (event.currentTarget as Element),
                )
                const increase = activate
                  ? value === 'right-center' || value === 'center-bottom'
                  : event.key === plus
                if (increase) step.plus()
                else step.minus()
                node.takeSnapshot('keyboard-resize')
              },
            }
          : {}
      return {
        ...keyboard,
        [designer?.props?.nodeResizeHandlerAttrName ||
        'data-designer-node-resize-handler']: value,
        class: `${prefix} ${directionClass[value]} ${value} pointer-events-auto absolute h-2.5 w-2.5 rounded-full border border-primary bg-background`,
      }
    }
    return () => {
      const allowResize = props.node.allowResize()
      if (!allowResize) return null
      const allowX = allowResize.includes('x')
      const allowY = allowResize.includes('y')
      return h(Fragment, [
        allowX && h('div', { ...createHandler('left-center') }),
        allowX && h('div', { ...createHandler('right-center') }),
        allowY && h('div', { ...createHandler('center-top') }),
        allowY && h('div', { ...createHandler('center-bottom') }),
        allowX && allowY && h('div', { ...createHandler('left-top') }),
        allowX && allowY && h('div', { ...createHandler('right-top') }),
        allowX && allowY && h('div', { ...createHandler('left-bottom') }),
        allowX && allowY && h('div', { ...createHandler('right-bottom') }),
      ])
    }
  },
})
