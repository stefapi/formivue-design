import { defineComponent, h } from 'vue'
import {
  ChevronDownIcon,
  PanelBottomIcon,
  GroupIcon,
  ListCollapseIcon,
} from '@lucide/vue'
import { DroppableWidget } from '@formivue-design/vue'
import { Button, Reset, Submit } from '@formivue-design/formivue-vue'
import { actionLayout } from '@formivue-design/shadcn-advanced-runtime/actions'
import { createMaterial } from './shared'
import * as locales from '../locales/actions'
import * as schemas from '../schemas/actions'

const buttons = ['Button', 'Submit', 'Reset']
function command(button: typeof Button) {
  const { componentName, props } =
    button.Resource[0].node.children[0].serialize()
  return { componentName, props }
}
function canvas(kind: keyof typeof schemas) {
  return defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const dropdown = kind === 'DropdownButton'
      const bar = kind === 'ActionBar'
      return () =>
        h(
          DroppableWidget,
          {
            style: attrs.style,
            className: dropdown
              ? 'inline-grid min-w-44 gap-1 rounded-xl border bg-popover p-2 shadow-sm'
              : bar
                ? 'flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-sm'
                : 'min-w-0',
          },
          () => [
            dropdown &&
              h(
                'span',
                {
                  class:
                    'flex items-center justify-between gap-2 px-2 py-1 text-sm font-semibold',
                },
                [
                  String(attrs.label || 'Actions'),
                  h(ChevronDownIcon, { class: 'size-4' }),
                ],
              ),
            bar && attrs.label
              ? h('strong', { class: 'text-sm' }, String(attrs.label))
              : null,
            h(
              'div',
              {
                class: dropdown
                  ? 'grid gap-1 [&_button]:w-full [&_button]:justify-start'
                  : [
                      'grow',
                      actionLayout(
                        attrs.align,
                        attrs.direction === 'vertical',
                        !!attrs.compact,
                      ),
                    ],
              },
              slots.default?.(),
            ),
          ],
        )
    },
  })
}
export const ButtonGroup = createMaterial({
  name: 'ButtonGroup',
  component: canvas('ButtonGroup'),
  icon: GroupIcon,
  schema: schemas.ButtonGroup,
  locales: locales.ButtonGroup,
  props: { direction: 'horizontal', align: 'start' },
  child: buttons,
  children: [command(Button), command(Submit)],
})
export const DropdownButton = createMaterial({
  name: 'DropdownButton',
  component: canvas('DropdownButton'),
  icon: ListCollapseIcon,
  schema: schemas.DropdownButton,
  locales: locales.DropdownButton,
  props: { align: 'start' },
  child: buttons,
  children: [command(Button), command(Reset)],
})
export const ActionBar = createMaterial({
  name: 'ActionBar',
  component: canvas('ActionBar'),
  icon: PanelBottomIcon,
  schema: schemas.ActionBar,
  locales: locales.ActionBar,
  props: { align: 'end' },
  child: [...buttons, 'ButtonGroup', 'DropdownButton'],
  children: [command(Reset), command(Submit)],
})
