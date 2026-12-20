// vue-settings-form — BoxStyleSetter (port de l'ère) : le quadri-input
// margin/padding (all ↔ top/right/bottom/left), sur FoldItem + SizeInput.
// Les labels par défaut portent les icônes Top/Right/Bottom/Left (vnodes
// créés au default props, sémantique defaultProps d'ère).
import { defineComponent, h, type PropType, type VNode } from 'vue'
import { observer } from '@formivue/reactive-vue'
import { useField } from '@formivue/vue'
import { usePrefix, IconWidget } from '@formivue-design/vue'
import { FoldItem } from '../FoldItem'
import { SizeInput } from '../SizeInput'
import { InputItems } from '../InputItems'
import cls from 'classnames'

type Position = 'top' | 'right' | 'left' | 'bottom' | 'all'

export interface IMarginStyleSetterProps {
  className?: string
  labels?: VNode[]
  value?: string
  onChange?: (value: string) => void
}

// Expand CSS shorthand before changing a single edge or corner.
function sides(value?: string) {
  const [top, right = top, bottom = top, left = right] = String(value ?? '')
    .trim()
    .split(/\s+(?![^()]*\))/)
  return { top, right, bottom, left }
}

const defaultLabels = () => [
  h(IconWidget, { infer: 'Top', size: 16 }),
  h(IconWidget, { infer: 'Right', size: 16 }),
  h(IconWidget, { infer: 'Bottom', size: 16 }),
  h(IconWidget, { infer: 'Left', size: 16 }),
]

export const BoxStyleSetter = observer(
  defineComponent({
    name: 'DBoxStyleSetter',
    inheritAttrs: false,
    props: {
      labels: {
        type: Array as PropType<VNode[]>,
        default: () => defaultLabels(),
      },
      value: { type: String, default: undefined },
      onChange: {
        type: null as unknown as PropType<(value: string) => void>,
        default: undefined,
      },
    },
    setup(props, { attrs }) {
      const field = useField<any>()
      const prefix = usePrefix('box-style-setter')
      const createPositionHandler = (
        position: Position,
        handlerProps: IMarginStyleSetterProps,
      ) => {
        const values = sides(handlerProps.value)
        const uniform = Object.values(values).every((v) => v === values.top)
        return {
          value:
            position === 'all'
              ? uniform
                ? values.top
                : undefined
              : values[position],
          onChange(value: string) {
            if (position !== 'all') values[position] = value
            handlerProps.onChange?.(
              Object.values(values)
                .map((v) => (position === 'all' ? value : v) || '0px')
                .join(' '),
            )
          },
        }
      }
      const sizeAt = (position: Position, iconIndex: number) =>
        h(
          InputItems.Item as any,
          {
            icon: props.labels?.[iconIndex],
          },
          {
            default: () =>
              h(SizeInput as any, {
                ...createPositionHandler(position, props as any),
                exclude: ['inherit', 'auto'],
              }),
          },
        )
      return () =>
        h(
          FoldItem as any,
          {
            label: field.value?.title,
            class: cls(prefix, attrs.class as string),
          },
          {
            default: () => [
              h(
                FoldItem.Base as any,
                {},
                {
                  default: () =>
                    h(SizeInput as any, {
                      ...createPositionHandler('all', props as any),
                      exclude: ['inherit', 'auto'],
                    }),
                },
              ),
              h(
                FoldItem.Extra as any,
                {},
                {
                  default: () =>
                    h(
                      InputItems as any,
                      { width: '50%' },
                      {
                        default: () => [
                          sizeAt('top', 0),
                          sizeAt('right', 1),
                          sizeAt('bottom', 2),
                          sizeAt('left', 3),
                        ],
                      },
                    ),
                },
              ),
            ],
          },
        )
    },
  }) as any,
)
