import { defineAsyncComponent, defineComponent, h } from 'vue'
import { GlobalRegistry, type TreeNode } from '@formivue-design/core'
import type { Form } from '@formivue/core'
import { observable } from '@formivue/reactive'
import { observer } from '@formivue/reactive-vue'
import {
  readDocumentI18n,
  reactionPath,
  useField,
  type ISchema,
  type DeclarativeReactions,
} from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-vue'
import {
  replaceCanvasUiTranslations,
  splitCanvasTranslations,
  translationProperties,
  type UiDocumentNode,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'
import { CollapseItem } from './components/CollapseItem'
import type { ISettingFormProps } from './types'

const Matrix = defineAsyncComponent(
  async () => (await import('@formivue-design/i18n-editor')).TranslationMatrix,
)
const QuickEditor = defineAsyncComponent(
  async () =>
    (await import('@formivue-design/i18n-editor')).QuickTranslationEditor,
)

export function multilingual(node: TreeNode) {
  if (node.isRoot || !node.root.props.i18n) return false
  try {
    return readDocumentI18n(node.root.props.i18n).locales.length > 1
  } catch {
    // Invalid imported settings can still be repaired on the root form.
    return false
  }
}

// The same field can be addressed through its layout or its data path.
// An array item represents every concrete row in the designer.
function location(node: TreeNode, layout = false) {
  const parts: string[] = []
  for (let at = node; !at.isRoot; at = at.parent) {
    if (at.parent.props.type === 'array') parts.unshift('0')
    else if (layout || at.props.type !== 'void')
      parts.unshift(at.props.name || at.id)
  }
  return parts
}
export function translationReactionWrites(node: TreeNode) {
  const paths = [location(node), location(node, true)]
  const writes = new Set<string>()
  node.root.eachChildren((source) => {
    const document: DeclarativeReactions =
      source.props['x-declarative-reactions']
    if (!Array.isArray(document?.entries)) return
    for (const entry of document.entries) {
      if (!entry?.reaction) continue
      if (entry.target) {
        if (typeof entry.target.path !== 'string') continue
        const destination = reactionPath(location(source), entry.target)?.split(
          '.',
        )
        if (
          !destination ||
          !paths.some(
            (parts) =>
              parts.length === destination.length &&
              parts.every(
                (part, i) =>
                  part === destination[i] ||
                  (part === '0' && /^\d+$/.test(destination[i])),
              ),
          )
        )
          continue
      } else if (source !== node || entry.effects?.length === 0) continue
      for (const actions of [entry.reaction.fulfill, entry.reaction.otherwise])
        if (Array.isArray(actions))
          for (const action of actions) writes.add(action?.property)
    }
  })
  return writes
}

// Only decorate the grouped settings schema, never the material or the exported field.
export function translationSettings(
  node: TreeNode,
  schema: ISchema,
  form: Form,
  settings: ISettingFormProps,
) {
  function commit(patch: Record<string, unknown>) {
    if (settings.commitTranslation) settings.commitTranslation(node, patch)
    else node.setProps(patch)
  }
  const paths = new Map<
    string,
    Extract<TranslationTarget, { kind: 'ui' }>['property']
  >()
  const focus =
    settings.translationFocus?.componentId === node.id
      ? settings.translationFocus
      : undefined
  const focusProps = (path: string) =>
    focus?.setting === path
      ? { takeFocus: focus.takeFocus, initialPath: focus.itemPath }
      : {}
  const columnPath = 'x-component-props.columns'
  const optionSettings = () => ({
    i18n: node.root.props.i18n,
    get model() {
      return settings.translationModel?.(node.id)
    },
  })
  const supported = translationProperties('ui')
  for (const section of Object.values(schema.properties ?? {})) {
    if (
      section?.['x-component'] !== 'CollapseItem' ||
      !section['x-component-props']?.sectionId
    )
      continue
    for (const [path, original] of Object.entries<ISchema>(
      section.properties ?? {},
    )) {
      if (
        path === columnPath &&
        original?.['x-decorator'] === 'FormItem' &&
        original.type === 'array'
      ) {
        section.properties[path] = {
          ...original,
          'x-decorator': 'TranslationItem',
        }
        continue
      }
      if (
        original?.['x-component'] === 'DataSourceSetter' &&
        (path === 'enum' || path === 'x-component-props.options')
      ) {
        section.properties[path] = {
          ...original,
          'x-component-props': {
            ...original['x-component-props'],
            translationOptions: optionSettings,
            commitOptionTranslations: settings.commitTranslation
              ? (items: unknown[]) =>
                  commit(
                    path === 'enum'
                      ? { enum: items }
                      : {
                          'x-component-props': {
                            ...node.props['x-component-props'],
                            options: items,
                          },
                        },
                  )
              : undefined,
          },
        }
      }
      if (
        original?.['x-decorator'] !== 'FormItem' ||
        !['Input', 'Input.TextArea'].includes(String(original['x-component']))
      )
        continue
      const candidate = path.startsWith('x-component-props.')
        ? path.replace('x-component-props.', 'props.')
        : 'field.' + path
      const property = supported.find((key) => key === candidate)
      if (!property) continue
      paths.set(path, property)
      section.properties[path] = {
        ...original,
        'x-decorator': 'TranslationItem',
      }
    }
  }

  const writes = observable.computed(() => translationReactionWrites(node))
  const annotation = observable.computed(() => {
    try {
      return splitCanvasTranslations(
        node.props['x-i18n'],
        node.props.type === 'void',
      )
    } catch {
      // Keep other settings usable when a hand-edited canvas has invalid annotations.
      return undefined
    }
  })
  const owner: UiDocumentNode = {
    id: node.id,
    key: node.props.name || node.id,
    kind: node.props.type === 'void' ? 'void' : 'field',
    component: node.props['x-component'],
    get field() {
      return { title: node.props.title, description: node.props.description }
    },
    get props() {
      return node.props['x-component-props']
    },
    get 'x-i18n'() {
      return annotation.value?.ui
    },
  }
  function columnMatrix(summary = false) {
    const items = node.props['x-component-props']?.columns
    // Numeric layout counts and axes using id/label are not title columns.
    if (
      !Array.isArray(items) ||
      !items.some(
        (item) =>
          item &&
          typeof item === 'object' &&
          ('title' in item || 'key' in item || Array.isArray(item.children)),
      )
    )
      return null
    const bindings = settings.contracts?.resolve(
      owner.component,
      owner.props,
    )?.bindings
    const reserved = Object.prototype.hasOwnProperty.call(
      bindings ?? {},
      'columns',
    )
    const controlled = [...writes.value].some(
      (path) =>
        path === 'x-component-props' ||
        path === columnPath ||
        path?.startsWith(columnPath + '.'),
    )
    const language = GlobalRegistry.getDesignerLanguage()
    if (reserved || controlled) {
      const token = reserved ? 'reservedColumns' : 'controlledColumns'
      return h(
        'small',
        {
          'data-translation-disabled': reserved ? 'reserved' : 'reaction',
          class: 'text-muted-foreground',
        },
        GlobalRegistry.getDesignerMessage(
          'SettingComponents.SettingsForm.' + token,
        ),
      )
    }
    return h(Matrix, {
      ...(summary && focusProps(columnPath)),
      kind: 'columns',
      items,
      options: optionSettings(),
      language,
      commit: (columns: unknown[]) =>
        commit({
          'x-component-props': { ...node.props['x-component-props'], columns },
        }),
    })
  }
  const TranslationControl = observer(
    defineComponent({
      name: 'PropertyTranslation',
      props: { path: { type: String, required: true }, inline: Boolean },
      setup(props) {
        return () => {
          const path = props.path
          if (path === columnPath) return columnMatrix()
          const property = paths.get(path)
          const field = form.query(path).take()
          if (!property || !field?.visible) return null
          const title = typeof field.title === 'string' ? field.title : path
          const label =
            property.startsWith('props.') && paths.has(property.slice(6))
              ? title + ' · ' + owner.component
              : title
          const source = 'value' in field ? field.value : undefined
          const options = {
            i18n: node.root.props.i18n,
            contracts: settings.contracts,
            get model() {
              if (!property.startsWith('field.') || owner.kind === 'void')
                return
              return (
                settings.translationModel?.(node.id) ?? {
                  root: { 'x-i18n': annotation.value?.model },
                }
              )
            },
            controlledBy: writes.value.has(path)
              ? ('reaction' as const)
              : undefined,
          }
          if (!annotation.value)
            return props.inline
              ? null
              : h(
                  'p',
                  { role: 'alert', class: 'text-xs text-destructive' },
                  label +
                    ' · ' +
                    GlobalRegistry.getDesignerMessage(
                      'SettingComponents.SettingsForm.invalidTranslations',
                    ),
                )
          const button = h(
            QuickEditor,
            {
              takeFocus: !props.inline ? focusProps(path).takeFocus : undefined,
              target: { kind: 'ui', node: owner, property },
              options,
              label,
              language: GlobalRegistry.getDesignerLanguage(),
              multiline: field.componentType === 'Input.TextArea',
              commit: (updated: TranslationTarget['node']) => {
                commit({
                  'x-i18n': replaceCanvasUiTranslations(
                    node.props['x-i18n'],
                    (updated as UiDocumentNode)['x-i18n'],
                  ),
                })
              },
            },
            {
              default: ({ progress, reason }) =>
                props.inline
                  ? h(
                      'svg',
                      {
                        viewBox: '0 0 24 24',
                        width: 16,
                        height: 16,
                        fill: 'none',
                        stroke: 'currentColor',
                        'stroke-width': 1.7,
                        'aria-hidden': true,
                      },
                      [
                        h('path', {
                          d: 'M2 5h12M8 2v3M5 8l6 7M12 5Q10 13 3 17M12 21l5-12 5 12M14 17h6',
                        }),
                      ],
                    )
                  : reason || progress,
            },
          )
          return props.inline
            ? button
            : h(
                'div',
                {
                  'data-translation-path': path,
                  class:
                    'flex items-center justify-between gap-2 border-b border-border py-2 last:border-0',
                },
                [
                  h('div', { class: 'min-w-0' }, [
                    h('div', { class: 'text-xs font-medium' }, label),
                    typeof source === 'string' &&
                      !source.includes('{{') &&
                      h(
                        'div',
                        {
                          class: 'truncate text-xs text-muted-foreground',
                          title: source,
                        },
                        source,
                      ),
                  ]),
                  button,
                ],
              )
        }
      },
    }),
  )
  const TranslationItem = defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const field = useField()
      return () =>
        h(
          'div',
          {
            class:
              field.value.path.toString() === columnPath
                ? 'grid min-w-0 gap-1.5'
                : 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5',
            'data-translation-setting': field.value.path.toString(),
          },
          [
            h(
              settings.components?.FormItem ?? Materials.FormItem,
              attrs,
              slots,
            ),
            h(TranslationControl, {
              path: field.value.path.toString(),
              inline: true,
            }),
          ],
        )
    },
  })
  const TranslationList = observer(
    defineComponent({
      setup: () => () => {
        const visible = [...paths.keys()].filter(
          (path) => form.query(path).take()?.visible,
        )
        const language = GlobalRegistry.getDesignerLanguage()
        const collections = ['enum', 'x-component-props.options'].flatMap(
          (path) => {
            const field = path === 'enum'
            const items = field
              ? node.props.enum
              : node.props['x-component-props']?.options
            if (
              !Array.isArray(items) ||
              !items.some((item) => item && typeof item === 'object') ||
              writes.value.has(path)
            )
              return []
            return [
              h(Matrix, {
                key: path,
                ...focusProps(path),
                kind: 'options',
                items,
                options: optionSettings(),
                language,
                label:
                  (language.startsWith('fr')
                    ? 'Traduire les options'
                    : language.startsWith('es')
                      ? 'Traducir opciones'
                      : 'Translate options') +
                  ' · ' +
                  (field ? 'enum' : 'props.options'),
                commit: (updated: unknown[]) =>
                  commit(
                    field
                      ? { enum: updated }
                      : {
                          'x-component-props': {
                            ...node.props['x-component-props'],
                            options: updated,
                          },
                        },
                  ),
              }),
            ]
          },
        )
        const columns = columnMatrix(true)
        if (!visible.length && !collections.length && !columns) return null
        return h(
          CollapseItem,
          {
            sectionId: 'translations',
            sectionTitle: 'SettingComponents.SettingsForm.translations',
            defaultExpand: !!focus,
          },
          () => [
            ...visible.map((path) =>
              h(TranslationControl, { key: path, path }),
            ),
            ...collections,
            columns,
          ],
        )
      },
    }),
  )
  schema.properties['translation-summary'] = {
    type: 'void',
    'x-component': 'TranslationList',
  }
  return { ...settings.components, TranslationItem, TranslationList }
}
