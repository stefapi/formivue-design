import {
  computed,
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useId,
  type PropType,
} from 'vue'
import { GlobalRegistry, type IResource } from '@formivue-design/core'
import { Dialog } from '@formivue-design/vue-ui'
import { message } from '../../../shared/language'
import type { PaletteGroup } from './PaletteWidget'
import { matchesResource, resourceLabel } from './palette-search'

export const WorkspaceActions = defineComponent({
  props: {
    groups: { type: Array as PropType<PaletteGroup[]>, required: true },
    canInsert: Boolean,
    expanded: Boolean,
    onExpand: {
      type: Function as PropType<(value: boolean) => void>,
      required: true,
    },
    onInsert: {
      type: Function as PropType<(resource: IResource) => void>,
      required: true,
    },
  },
  setup(props, { expose }) {
    expose({ openInsert: () => changeOpen(true) })
    const id = useId()
    const open = ref(false)
    const query = ref('')
    const index = ref(0)
    const trigger = ref<HTMLButtonElement>()
    const input = ref<HTMLInputElement>()
    const results = computed(() =>
      props.groups.flatMap((group) => {
        const category =
          GlobalRegistry.getDesignerMessage(group.title) || group.title
        return group.sources.flatMap((source) =>
          (source.Resource ?? [])
            .filter(
              (resource) =>
                !query.value.trim() ||
                matchesResource(resource, category, query.value),
            )
            .map((resource) => ({ resource, category })),
        )
      }),
    )
    function changeOpen(value: boolean) {
      open.value = value
      if (value) {
        query.value = ''
        index.value = 0
        nextTick(() => input.value?.focus())
      } else nextTick(() => trigger.value?.focus())
    }
    function insert(resource: IResource) {
      if (!props.canInsert) return
      props.onInsert(resource)
      changeOpen(false)
    }
    function shortcuts(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        open.value ||
        document.querySelector(
          'dialog[open],[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"]',
        )
      )
        return
      if (
        event.target instanceof Element &&
        event.target.closest(
          'input,textarea,select,[contenteditable=true],.monaco-editor',
        )
      )
        return
      if (event.key === 'Escape' && props.expanded) {
        props.onExpand(false)
      } else if (
        props.canInsert &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        changeOpen(true)
      }
    }
    onMounted(() => window.addEventListener('keydown', shortcuts))
    onUnmounted(() => window.removeEventListener('keydown', shortcuts))
    function navigate(event: KeyboardEvent) {
      if (event.isComposing) return
      if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) return
      event.preventDefault()
      event.stopPropagation()
      const count = results.value.length
      if (!count) return
      if (event.key === 'Enter') {
        if (!event.repeat) insert(results.value[index.value].resource)
        return
      }
      index.value =
        (index.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count
      nextTick(() =>
        document
          .getElementById(id + '-' + index.value)
          ?.scrollIntoView?.({ block: 'nearest' }),
      )
    }
    return () => {
      const label = message([
        'Quick insert',
        'Insertion rapide',
        'Inserción rápida',
      ])
      const search = message([
        'Search components',
        'Rechercher un composant',
        'Buscar componentes',
      ])
      const expand = message(
        props.expanded
          ? ['Restore panels', 'Rétablir les panneaux', 'Restaurar paneles']
          : [
              'Expand workspace',
              'Agrandir le canevas',
              'Ampliar el área de trabajo',
            ],
      )
      return [
        props.canInsert &&
          h(
            'button',
            {
              ref: trigger,
              type: 'button',
              class: 'quick-insert',
              'aria-label': label,
              'aria-haspopup': 'dialog',
              'aria-expanded': open.value,
              'aria-keyshortcuts': 'Control+k Meta+k',
              title: label + ' (Ctrl/⌘ K)',
              onClick: () => changeOpen(true),
            },
            [
              h('span', { 'aria-hidden': true }, '+'),
              h('span', message(['Insert', 'Insérer', 'Insertar'])),
              h(
                'kbd',
                navigator.platform?.startsWith('Mac') ? '⌘ K' : 'Ctrl K',
              ),
            ],
          ),
        h(
          'button',
          {
            type: 'button',
            class: 'expand-workspace',
            'aria-label': expand,
            title: expand,
            'aria-pressed': props.expanded,
            onClick: () => props.onExpand(!props.expanded),
          },
          [
            h(
              'svg',
              {
                'aria-hidden': true,
                width: 17,
                height: 17,
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': 2,
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
              },
              [
                h('path', {
                  d: props.expanded
                    ? 'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6'
                    : 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
                }),
              ],
            ),
          ],
        ),
        open.value &&
          h(
            Dialog,
            {
              open: true,
              title: label,
              class: 'quick-dialog',
              onCancel: () => changeOpen(false),
              description: message([
                'Choose a component to add to the end of the form.',
                'Choisissez un composant à ajouter à la fin du formulaire.',
                'Elija un componente para añadir al final del formulario.',
              ]),
            },
            {
              default: () => [
                h('input', {
                  ref: input,
                  role: 'combobox',
                  'aria-label': search,
                  'aria-controls': id,
                  'aria-expanded': true,
                  'aria-autocomplete': 'list',
                  'aria-activedescendant': results.value.length
                    ? id + '-' + index.value
                    : undefined,
                  placeholder: search,
                  value: query.value,
                  onInput: (e: Event) => {
                    query.value = (e.target as HTMLInputElement).value
                    index.value = 0
                    const list = document.getElementById(id)
                    if (list) list.scrollTop = 0
                  },
                  onKeydown: navigate,
                }),
                h(
                  'div',
                  { role: 'listbox', id, 'aria-label': label },
                  results.value.map(({ resource, category }, i) =>
                    h(
                      'div',
                      {
                        role: 'option',
                        key: resource.node.id,
                        id: id + '-' + i,
                        'aria-selected': index.value === i,
                        onMousedown: (e: MouseEvent) => e.preventDefault(),
                        onClick: () => insert(resource),
                      },
                      [
                        h('span', resourceLabel(resource)),
                        h('small', category),
                      ],
                    ),
                  ),
                ),
                !results.value.length &&
                  h(
                    'p',
                    { role: 'status' },
                    message([
                      'No matching components',
                      'Aucun composant trouvé',
                      'Sin resultados',
                    ]),
                  ),
                h(
                  'small',
                  message([
                    '↑ ↓ Navigate · Enter to insert · Esc to close',
                    '↑ ↓ Naviguer · Entrée pour insérer · Échap pour fermer',
                    '↑ ↓ Navegar · Intro para insertar · Esc para cerrar',
                  ]),
                ),
              ],
            },
          ),
      ]
    }
  },
})
