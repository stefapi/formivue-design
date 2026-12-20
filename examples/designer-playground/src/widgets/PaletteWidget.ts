import {
  defineComponent,
  h,
  ref,
  shallowRef,
  nextTick,
  type Component,
  type PropType,
  type VNode,
} from 'vue'
import {
  GlobalRegistry,
  type IResource,
  type IResourceHost,
  type TreeNode,
} from '@formivue-design/core'
import { ResourceWidget, IconWidget, useDesigner } from '@formivue-design/vue'
import { Dialog } from '@formivue-design/vue-ui'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import { message } from '../../../shared/language'
import { matchesResource, resourceKey, resourceLabel } from './palette-search'

export interface PaletteGroup {
  title: string
  sources: IResourceHost[]
  className?: string
  defaultExpand?: boolean
}

type Registry = Record<string, Component>
const Sample = defineComponent({
  props: {
    resource: { type: Object as PropType<IResource>, required: true },
    materials: { type: Object as PropType<Registry>, required: true },
  },
  setup(props) {
    const form = createForm()
    const { SchemaField } = createSchemaField({ components: props.materials })
    // Use a detached template so samples never register fields on the canvas.
    const children = props.resource.node.children.map((child) =>
      child.serialize(),
    )
    const field = children[0]
    const example = message(['Example', 'Exemple', 'Ejemplo'])
    const input = (index = 1) => ({
      children: [],
      componentName: 'Field',
      props: {
        name: 'example' + index,
        title: example + ' ' + index,
        type: 'string',
        'x-component': 'Input',
        'x-decorator': 'FormItem',
      },
    })
    const key = resourceKey(props.resource)
    if (key === 'Text') field.props['x-component-props'] = { content: example }
    const options = [1, 2].map((value) => ({
      value,
      label: example + ' ' + value,
    }))
    if (['Transfer', 'Select'].includes(key)) field.props.enum = options
    if (['TreeSelect', 'Cascader'].includes(key))
      field.props.enum = [{ value: 'group', label: example, children: options }]
    if (
      [
        'FormGrid',
        'Carousel',
        'Resizable',
        'Stepper',
        'Questionnaire',
      ].includes(key)
    ) {
      field.children?.forEach((section, index) => {
        if (!section.children?.length) section.children = [input(index + 1)]
      })
    }
    if (!field.children?.length) {
      if (
        [
          'object',
          'Card',
          'Space',
          'FormLayout',
          'Drawer',
          'Sheet',
          'ScrollArea',
        ].includes(key)
      )
        field.children = [input()]
      const section =
        key === 'FormTab'
          ? 'FormTab.TabPane'
          : key === 'FormCollapse'
            ? 'FormCollapse.CollapsePanel'
            : undefined
      if (section)
        field.children = [
          {
            componentName: 'Field',
            props: {
              name: 'sample',
              type: 'void',
              'x-component': section,
              'x-component-props': { title: example },
            },
            children: [input()],
          },
        ]
      if (['ArrayCards', 'ArrayTable'].includes(key)) {
        field.props.default = [{}]
        const column = {
          componentName: 'Field',
          props: {
            name: 'column',
            type: 'void',
            'x-component': 'ArrayTable.Column',
            'x-component-props': { title: example },
          },
          children: [input()],
        }
        field.children = [
          {
            componentName: 'Field',
            props: { type: 'object' },
            children: key === 'ArrayCards' ? [input()] : [column],
          },
        ]
      }
    }
    const { schema } = transformToSchema({ componentName: 'Form', children })
    return () => h(FormProvider, { form }, () => h(SchemaField, { schema }))
  },
})

function storedList(name: string) {
  const key = 'formivue-palette-' + name
  const ids = ref<string[]>([])
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(saved))
      ids.value = [...new Set(saved.filter((id) => typeof id === 'string'))]
  } catch {
    /* Storage is optional in embedded designers. */
  }
  function update(next: string[]) {
    ids.value = next
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* Keep the in-memory list. */
    }
  }
  return { ids, update }
}

const paths = {
  all: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  favorites: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z',
  recent: 'M3 12a9 9 0 1 0 9-9 10 10 0 0 0-8 4L3 8m0-5v5h5m4-1v5l3 2',
  list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  expand: 'M6 9l6-6 6 6M6 15l6 6 6-6',
  collapse: 'M6 3l6 6 6-6M6 21l6-6 6 6',
}
function icon(name: keyof typeof paths) {
  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: 16,
      height: 16,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': true,
    },
    [h('path', { d: paths[name] })],
  )
}

const action =
  'grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-primary focus-visible:ring-2 focus-visible:ring-ring'
export const PaletteWidget = observer(
  defineComponent({
    name: 'PaletteWidget',
    props: {
      groups: { type: Array as PropType<PaletteGroup[]>, required: true },
      materials: { type: Object as PropType<Registry>, required: true },
      onInsert: {
        type: Function as PropType<(resource: IResource) => void>,
        required: true,
      },
    },
    setup(props) {
      const favorites = storedList('favorites')
      const recent = storedList('recent')
      const query = ref('')
      const palette = ref<HTMLElement>()
      const compact = ref(false)
      const viewKey = 'formivue-palette-view'
      try {
        compact.value = localStorage.getItem(viewKey) === 'list'
      } catch {
        // Embedded designers may not have storage access.
      }
      function changeView() {
        compact.value = !compact.value
        try {
          localStorage.setItem(viewKey, compact.value ? 'list' : 'grid')
        } catch {
          // The view still works for the current session.
        }
      }
      function resetScroll() {
        const container = palette.value?.closest(
          '.dn-composite-panel-tabs-body',
        )
        if (container) container.scrollTop = 0
      }
      function navigate(event: KeyboardEvent) {
        const target = event.target as HTMLElement
        if (
          !target.matches('[data-designer-source-id]') ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return
        const columns = compact.value ? 1 : 2
        const step = new Map([
          ['ArrowLeft', -1],
          ['ArrowRight', 1],
          ['ArrowDown', columns],
          ['ArrowUp', -columns],
        ]).get(event.key)
        if (!step) return
        event.preventDefault()
        event.stopPropagation()
        const root = palette.value!
        const tiles = Array.from(
          root.querySelectorAll<HTMLElement>(
            '.dn-resource.expand [data-designer-source-id]',
          ),
        )
        const index = tiles.indexOf(target)
        if (index < 0) return
        if (index + step < 0) root.querySelector('input')?.focus()
        else tiles[Math.min(index + step, tiles.length - 1)].focus()
      }
      function foldButton(expand: boolean) {
        const label = message(
          expand
            ? [
                'Expand categories',
                'Déplier les catégories',
                'Expandir categorías',
              ]
            : [
                'Collapse categories',
                'Replier les catégories',
                'Contraer categorías',
              ],
        )
        return h(
          'button',
          {
            type: 'button',
            class: expand ? 'palette-expand' : 'palette-collapse',
            title: label,
            'aria-label': label,
            onClick: () => {
              const root = palette.value!
              for (const header of root.querySelectorAll<HTMLButtonElement>(
                `.dn-resource-header[aria-expanded="${!expand}"]`,
              ))
                header.click()
              resetScroll()
              nextTick(() =>
                root
                  .querySelector<HTMLButtonElement>(
                    expand ? '.palette-collapse' : '.palette-expand',
                  )
                  ?.focus(),
              )
            },
          },
          [icon(expand ? 'expand' : 'collapse')],
        )
      }
      const tab = ref<'all' | 'favorites' | 'recent'>('all')
      const preview = shallowRef<IResource>()
      let opener: HTMLElement
      const groups = props.groups.map((group) => ({
        ...group,
        resources: group.sources.flatMap((source) => source.Resource ?? []),
      }))
      const resources = groups.flatMap((group) => group.resources)
      const byId = new Map(
        resources.map((resource) => [resource.node.id, resourceKey(resource)]),
      )
      const byKey = new Map(
        resources.map((resource) => [resourceKey(resource), resource]),
      )
      useDesigner((engine) =>
        engine.subscribeWith(
          [
            'append:node',
            'prepend:node',
            'insert:before',
            'insert:after',
            'insert:children',
          ],
          (event) => {
            const origins = event.data.originSourceParents as
              TreeNode[] | undefined
            const added = event.data.source as TreeNode[]
            origins?.forEach((parent, index) => {
              const key = byId.get(parent?.id)
              if (!key) return
              // Mutation events precede the operation. Ignore rejected drops and moves.
              nextTick(() => {
                if (added[index]?.parent?.children.includes(added[index]))
                  recent.update(
                    [key, ...recent.ids.value.filter((id) => id !== key)].slice(
                      0,
                      8,
                    ),
                  )
              })
            })
          },
        ),
      )
      function close() {
        preview.value = undefined
        nextTick(() => opener?.focus())
      }
      function tile(resource: IResource, node: VNode) {
        const key = resourceKey(resource)
        const label = resourceLabel(resource)
        const saved = favorites.ids.value.includes(key)
        const favorite =
          message(
            saved
              ? [
                  'Remove from favorites',
                  'Retirer des favoris',
                  'Quitar de favoritos',
                ]
              : [
                  'Add to favorites',
                  'Ajouter aux favoris',
                  'Añadir a favoritos',
                ],
          ) +
          ' · ' +
          label
        const show =
          message(['Preview', 'Aperçu', 'Vista previa']) + ' · ' + label
        return h(
          'div',
          {
            key,
            class: 'relative grid min-w-0 bg-background',
            'data-palette-key': key,
          },
          [
            node,
            h(
              'button',
              {
                type: 'button',
                class: [
                  action,
                  'absolute left-0.5 top-0.5 z-[2]',
                  saved && 'text-amber-600',
                ],
                title: favorite,
                'aria-label': favorite,
                'aria-pressed': saved,
                onClick: () =>
                  favorites.update(
                    saved
                      ? favorites.ids.value.filter((id) => id !== key)
                      : [key, ...favorites.ids.value],
                  ),
              },
              [icon('favorites')],
            ),
            h(
              'button',
              {
                type: 'button',
                class: [action, 'absolute right-0.5 top-0.5 z-[2]'],
                title: show,
                'aria-label': show,
                onClick: (e: MouseEvent) => {
                  opener = e.currentTarget as HTMLElement
                  preview.value = resource
                },
              },
              [h(IconWidget, { infer: 'Eye', size: 15 })],
            ),
          ],
        )
      }
      return () => {
        const tabs = {
          all: message(['All', 'Tous', 'Todos']),
          favorites: message(['Favorites', 'Favoris', 'Favoritos']),
          recent: message(['Recent', 'Récents', 'Recientes']),
        }
        const search = message([
          'Search components',
          'Rechercher un composant',
          'Buscar componentes',
        ])
        const term = query.value.trim()
        const matches = (resource: IResource, title: string) =>
          !term ||
          matchesResource(
            resource,
            GlobalRegistry.getDesignerMessage(title) || title,
            term,
          )
        const visible = groups.map((group) => ({
          ...group,
          resources: group.resources.filter((r) => matches(r, group.title)),
        }))
        const sections =
          tab.value === 'all'
            ? visible
            : [
                {
                  title: tabs[tab.value],
                  className: '',
                  defaultExpand: true,
                  resources: (tab.value === 'recent'
                    ? recent
                    : favorites
                  ).ids.value.flatMap((id) => {
                    const resource = byKey.get(id)
                    return resource &&
                      visible.some((group) =>
                        group.resources.includes(resource),
                      )
                      ? [resource]
                      : []
                  }),
                },
              ]
        const results = sections.filter((group) => group.resources.length)
        const sample = preview.value
        const view = message(
          compact.value
            ? ['Grid view', 'Vue en grille', 'Vista de cuadrícula']
            : ['List view', 'Vue en liste', 'Vista de lista'],
        )
        const total = results.reduce(
          (sum, group) => sum + group.resources.length,
          0,
        )
        return h(
          'div',
          {
            ref: palette,
            onKeydown: navigate,
            'data-slot': 'component-palette',
            'data-view': compact.value ? 'list' : 'grid',
          },
          [
            h(
              'div',
              {
                class: 'palette-toolbar',
              },
              [
                h('div', { class: 'palette-controls' }, [
                  h('input', {
                    type: 'search',
                    placeholder: message(['Search…', 'Rechercher…', 'Buscar…']),
                    'aria-label': search,
                    value: query.value,
                    class:
                      'h-8 w-full min-w-0 rounded-md border bg-background px-2 text-xs focus-visible:ring-2 focus-visible:ring-ring',
                    onInput: (event: Event) => {
                      query.value = (event.target as HTMLInputElement).value
                      resetScroll()
                    },
                    onKeydown: (event: KeyboardEvent) => {
                      event.stopPropagation()
                      if (event.isComposing) return
                      if (event.key === 'Escape') {
                        query.value = ''
                        resetScroll()
                      }
                      if (
                        event.key === 'Enter' &&
                        term &&
                        results.length === 1 &&
                        results[0].resources.length === 1
                      ) {
                        event.preventDefault()
                        if (!event.repeat)
                          props.onInsert(results[0].resources[0])
                      }
                      if (event.key === 'ArrowDown' && results.length) {
                        event.preventDefault()
                        const root = palette.value!
                        const target =
                          root.querySelector<HTMLElement>(
                            '.dn-resource.expand [data-designer-source-id]',
                          ) ??
                          root.querySelector<HTMLElement>('.dn-resource-header')
                        target?.focus()
                      }
                    },
                  }),
                  h(
                    'button',
                    {
                      type: 'button',
                      title: view,
                      'aria-label': view,
                      onClick: changeView,
                    },
                    [icon(compact.value ? 'all' : 'list')],
                  ),
                  ...(results.length > 1
                    ? [foldButton(false), foldButton(true)]
                    : []),
                ]),
                h(
                  'div',
                  { class: 'palette-filters' },
                  (Object.keys(tabs) as (keyof typeof tabs)[]).map((id) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        class:
                          'flex-1 rounded px-1 py-1 text-xs aria-pressed:bg-background aria-pressed:shadow-sm focus-visible:ring-2 focus-visible:ring-ring',
                        'aria-pressed': tab.value === id,
                        onClick: () => {
                          tab.value = id
                          resetScroll()
                        },
                      },
                      [icon(id), tabs[id]],
                    ),
                  ),
                ),
                h(
                  'p',
                  {
                    class: 'palette-hint',
                    role: term && total ? 'status' : undefined,
                  },
                  term && total
                    ? message(
                        total === 1
                          ? [
                              '1 result · Enter to insert',
                              '1 résultat · Entrée pour insérer',
                              '1 resultado · Intro para insertar',
                            ]
                          : ['{n} results', '{n} résultats', '{n} resultados'],
                        { n: total },
                      )
                    : total
                      ? [
                          h(
                            'span',
                            { class: 'palette-pointer-hint' },
                            message(
                              tab.value !== 'all'
                                ? [
                                    'Click or press Enter to insert.',
                                    'Cliquez ou appuyez sur Entrée pour insérer.',
                                    'Clic o Intro para insertar.',
                                  ]
                                : results.some((group) => group.className)
                                  ? [
                                      'Drag or press Enter to insert.',
                                      'Glissez ou appuyez sur Entrée pour insérer.',
                                      'Arrastra o pulsa Intro para insertar.',
                                    ]
                                  : [
                                      'Double-click or press Enter to insert.',
                                      'Double-clic ou Entrée pour insérer.',
                                      'Doble clic o Intro para insertar.',
                                    ],
                            ),
                          ),
                          h(
                            'span',
                            { class: 'palette-touch-hint' },
                            message([
                              'Tap a component to insert it.',
                              'Touchez un composant pour l’insérer.',
                              'Toca un componente para insertarlo.',
                            ]),
                          ),
                        ]
                      : null,
                ),
              ],
            ),
            ...results.map((group) =>
              h(
                ResourceWidget,
                {
                  key: tab.value + group.title + !!term,
                  title: group.title,
                  columns: 2,
                  'data-category':
                    tab.value === 'all' ? group.title : tab.value,
                  style: {
                    '--category-count': '"' + group.resources.length + '"',
                  },
                  className: group.className,
                  defaultExpand: term ? true : group.defaultExpand,
                  sources: [group.resources],
                  doubleClick: !group.className && tab.value === 'all',
                  onActivate: props.onInsert,
                },
                { item: tile },
              ),
            ),
            !results.length
              ? h(
                  'p',
                  { role: 'status', class: 'palette-empty' },
                  term
                    ? message([
                        'No matching components',
                        'Aucun composant trouvé',
                        'No hay coincidencias',
                      ])
                    : tab.value === 'favorites'
                      ? message([
                          'Use the star to save a component.',
                          'Cliquez sur une étoile pour ajouter un favori.',
                          'Usa la estrella para guardar un favorito.',
                        ])
                      : message([
                          'No recent insertions',
                          'Aucune insertion récente',
                          'Sin inserciones recientes',
                        ]),
                )
              : null,
            sample
              ? h(
                  Dialog,
                  {
                    open: true,
                    title: resourceLabel(sample),
                    description: message([
                      'Preview only. Changes here are discarded.',
                      'Aperçu uniquement. Les modifications ici ne sont pas conservées.',
                      'Vista previa. Los cambios no se guardan.',
                    ]),
                    'data-palette-dialog': resourceKey(sample),
                    width: 620,
                    style: {
                      maxWidth: 'calc(100vw - 24px)',
                      maxHeight: '90dvh',
                    },
                    class: 'overflow-hidden',
                    onCancel: close,
                  },
                  {
                    default: () =>
                      h(
                        'div',
                        {
                          'data-studio-preview': '',
                          'data-slot': 'palette-preview',
                        },
                        [
                          h(Sample, {
                            resource: sample,
                            materials: props.materials,
                          }),
                        ],
                      ),
                    footer: () =>
                      h(
                        'button',
                        {
                          type: 'button',
                          class:
                            'rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground',
                          onClick: () => {
                            props.onInsert(sample)
                            close()
                          },
                        },
                        message(['Insert', 'Insérer', 'Insertar']),
                      ),
                  },
                )
              : null,
          ],
        )
      }
    },
  }),
)
