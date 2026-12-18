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
              [
                h(
                  'span',
                  { 'aria-hidden': true, class: 'text-base' },
                  saved ? '★' : '☆',
                ),
              ],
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
        return h('div', { 'data-slot': 'component-palette' }, [
          h(
            'div',
            {
              class: 'sticky top-0 z-10 grid gap-2 border-b bg-background p-2',
            },
            [
              h('input', {
                type: 'search',
                placeholder: search,
                'aria-label': search,
                value: query.value,
                class:
                  'h-8 w-full min-w-0 rounded-md border bg-background px-2 text-xs focus-visible:ring-2 focus-visible:ring-ring',
                onInput: (event: Event) => {
                  query.value = (event.target as HTMLInputElement).value
                },
                onKeydown: (event: KeyboardEvent) => {
                  event.stopPropagation()
                  if (event.isComposing) return
                  if (event.key === 'Escape') query.value = ''
                  if (
                    event.key === 'Enter' &&
                    term &&
                    results.length === 1 &&
                    results[0].resources.length === 1
                  ) {
                    event.preventDefault()
                    if (!event.repeat) props.onInsert(results[0].resources[0])
                  }
                  if (event.key === 'ArrowDown' && results.length) {
                    event.preventDefault()
                    const input = event.currentTarget as HTMLInputElement
                    input
                      .closest('[data-slot=component-palette]')
                      ?.querySelector<HTMLElement>('[data-designer-source-id]')
                      ?.focus()
                  }
                },
              }),
              h(
                'div',
                { class: 'flex gap-0.5 rounded-md bg-muted p-0.5' },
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
                      },
                    },
                    tabs[id],
                  ),
                ),
              ),
              h(
                'p',
                { class: 'text-[11px] leading-snug text-muted-foreground' },
                message([
                  'Double-click or press Enter to insert.',
                  'Double-cliquez ou appuyez sur Entrée pour insérer.',
                  'Doble clic o Intro para insertar.',
                ]),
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
                { role: 'status', class: 'p-4 text-sm text-muted-foreground' },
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
                  class: 'max-h-[85vh] overflow-auto',
                  onCancel: close,
                },
                {
                  default: () =>
                    h(
                      'div',
                      {
                        class: 'min-w-0 rounded-lg border p-4',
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
        ])
      }
    },
  }),
)
