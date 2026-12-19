// formivue/setters — DataSourceSetter (port de l'ère) : trigger « Configurer »
// + dialog (reka-ui Dialog vue-ui) — arbre gauche / propriétés droite.
// Modal antd → Dialog headless : footer OK/Cancel maison (les locales antd
// pack disparaissent — V1, labels littéraux documentés), width 65% par
// attr style (le Dialog px par défaut), treeDataSource observable re-créé à
// chaque OUVERTURE (sémantique useMemo [value, modalVisible] d'ère — le
// contenu du dialog ne monte qu'ouvert), commit OK → transformDataToValue.
import {
  defineAsyncComponent,
  defineComponent,
  h,
  ref,
  shallowRef,
  type CSSProperties,
  type PropType,
} from 'vue'
import { observable } from '@formivue/reactive'
import { observer } from '@formivue/reactive-vue'
import type { Form } from '@formivue/core'
import { TextWidget, usePrefix } from '@formivue-design/vue'
import { GlobalRegistry } from '@formivue-design/core'
import { Button, Dialog } from '@formivue-design/vue-ui'
import cls from 'classnames'
import { DataSettingPanel } from './DataSettingPanel'
import { TreePanel } from './TreePanel'
import {
  transformDataToValue,
  transformValueToData,
  traverseTree,
  setOptionTranslations,
} from './shared'
import type { IDataSourceItem, ITreeDataSource } from './types'

import type { TranslationEditorOptions } from '@formivue-design/i18n-editor'
const Matrix = defineAsyncComponent(
  async () => (await import('@formivue-design/i18n-editor')).TranslationMatrix,
)

export interface IDataSourceSetterProps {
  translationOptions?: () => TranslationEditorOptions
  className?: string
  style?: CSSProperties
  onChange: (dataSource: IDataSourceItem[]) => void
  value: IDataSourceItem[]
  allowTree?: boolean
  allowExtendOption?: boolean
  defaultOptionValue?: {
    label: string
    value: any
  }[]
  effects?: (form: Form<any>) => void
}

// The setter normalizes absent children to an empty list. Preserve the
// source representation for a translation-only transaction.
function restoreShape(source: IDataSourceItem[], items: IDataSourceItem[]) {
  return items.map((item, i) => {
    const original = source[i]
    if (!original?.children && !item.children?.length) delete item.children
    else if (item.children)
      item.children = restoreShape(original?.children ?? [], item.children)
    return item
  })
}

export const DataSourceSetter = observer(
  defineComponent({
    name: 'DDataSourceSetter',
    inheritAttrs: false,
    props: {
      commitOptionTranslations: Function as PropType<
        (items: IDataSourceItem[]) => void
      >,
      translationOptions: Function as PropType<
        IDataSourceSetterProps['translationOptions']
      >,
      className: { type: String, default: undefined },
      style: { type: Object as PropType<CSSProperties>, default: undefined },
      value: {
        type: Array as PropType<IDataSourceItem[]>,
        default: () => [],
      },
      onChange: {
        type: null as unknown as PropType<
          (dataSource: IDataSourceItem[]) => void
        >,
        required: true,
      },
      allowTree: { type: Boolean, default: true },
      allowExtendOption: { type: Boolean, default: true },
      defaultOptionValue: {
        type: Array as PropType<{ label: string; value: any }[]>,
        default: undefined,
      },
      effects: {
        type: null as unknown as PropType<(form: Form<any>) => void>,
        default: undefined,
      },
    },
    setup(props, { attrs }) {
      const prefix = usePrefix('data-source-setter')
      const modalVisible = ref(false)
      // observable d'ère — recréé à chaque ouverture (montage du contenu)
      // shallowRef : un ref() profond « vue-reactifie » le proxy observable
      // formivue (isObservable → faux → createForm clone → write-through mort)
      const treeDataSourceRef = shallowRef<ITreeDataSource | null>(null)
      const conflict = ref(false)
      let initial: string
      let translated = false
      const openModal = () => {
        conflict.value = false
        translated = false
        initial = JSON.stringify(props.value)
        treeDataSourceRef.value = observable({
          dataSource: transformValueToData(props.value ?? []),
          selectedKey: '',
        })
        modalVisible.value = true
      }
      const closeModal = () => {
        modalVisible.value = false
      }
      return () => {
        const treeDataSource = treeDataSourceRef.value
        const options = modalVisible.value && props.translationOptions?.()
        const items =
          treeDataSource && options
            ? transformDataToValue(treeDataSource.dataSource)
            : []
        let reserved = false
        if (modalVisible.value && treeDataSource)
          traverseTree(treeDataSource.dataSource, (node) => {
            if (node.map?.some((pair) => pair.label === 'x-i18n'))
              reserved = true
          })
        const language = GlobalRegistry.getDesignerLanguage()
        return [
          h(
            Button,
            {
              block: true,
              ...attrs,
              class: cls((attrs as any).class, props.className),
              style: props.style,
              onClick: openModal,
            },
            {
              default: () => [
                h(TextWidget, {
                  token:
                    'SettingComponents.DataSourceSetter.configureDataSource',
                }),
              ],
            },
          ),
          h(
            Dialog,
            {
              open: modalVisible.value,
              style: { width: '65%' },
              'onUpdate:open': (open: boolean) => {
                if (!open) closeModal()
              },
            },
            {
              title: () => [
                h(TextWidget, {
                  token:
                    'SettingComponents.DataSourceSetter.configureDataSource',
                }),
              ],
              default: () =>
                modalVisible.value && treeDataSource
                  ? [
                      conflict.value &&
                        h(
                          'p',
                          { role: 'alert', class: 'text-destructive' },
                          language.startsWith('fr')
                            ? 'Vérifiez les brouillons et la liste des options.'
                            : language.startsWith('es')
                              ? 'Revise los borradores y las opciones.'
                              : 'Check pending drafts and options.',
                        ),
                      reserved &&
                        h(
                          'p',
                          { role: 'alert', class: 'text-destructive' },
                          language.startsWith('fr')
                            ? 'La clé x-i18n est réservée aux traductions.'
                            : language.startsWith('es')
                              ? 'La clave x-i18n está reservada para las traducciones.'
                              : 'The x-i18n key is reserved for translations.',
                        ),
                      options &&
                        items.length > 0 &&
                        h(Matrix, {
                          kind: 'options',
                          items,
                          options,
                          language,
                          onApply: (updated: IDataSourceItem[]) => {
                            translated = true
                            setOptionTranslations(
                              treeDataSource.dataSource,
                              updated,
                            )
                          },
                        }),
                      h(
                        'div',
                        {
                          class: cls(
                            prefix,
                            'flex w-full justify-around rounded-md border border-border',
                          ),
                        },
                        [
                          h(
                            'div',
                            {
                              class: 'relative w-2/5 border-r border-border',
                            },
                            [
                              h(TreePanel as any, {
                                treeDataSource,
                                allowTree: props.allowTree,
                                defaultOptionValue: props.defaultOptionValue,
                              }),
                            ],
                          ),
                          h('div', { class: 'w-3/5' }, [
                            h(DataSettingPanel as any, {
                              treeDataSource,
                              allowExtendOption: props.allowExtendOption,
                              effects: props.effects,
                            }),
                          ]),
                        ],
                      ),
                    ]
                  : [],
              footer: () => [
                h(
                  Button,
                  {
                    'aria-label':
                      String(
                        GlobalRegistry.getDesignerMessage(
                          'SettingComponents.Common.cancel',
                        ) ?? '',
                      ) || 'Cancel',
                    onClick: closeModal,
                  },
                  {
                    default: () =>
                      h(TextWidget, {
                        token: 'SettingComponents.Common.cancel',
                        defaultMessage: 'Cancel',
                      }),
                  },
                ),
                h(
                  Button,
                  {
                    type: 'primary',
                    disabled: reserved,
                    'aria-label':
                      String(
                        GlobalRegistry.getDesignerMessage(
                          'SettingComponents.Common.ok',
                        ) ?? '',
                      ) || 'OK',
                    onClick: () => {
                      if (reserved) return
                      if (treeDataSource) {
                        const next = transformDataToValue(
                          treeDataSource.dataSource,
                        )
                        if (translated && props.commitOptionTranslations) {
                          try {
                            if (initial !== JSON.stringify(props.value))
                              throw new Error('Options changed')
                            props.commitOptionTranslations(
                              restoreShape(props.value, next),
                            )
                          } catch {
                            conflict.value = true
                            return
                          }
                        } else props.onChange?.(next)
                      }
                      closeModal()
                    },
                  },
                  {
                    default: () =>
                      h(TextWidget, {
                        token: 'SettingComponents.Common.ok',
                        defaultMessage: 'OK',
                      }),
                  },
                ),
              ],
            },
          ),
        ]
      }
    },
  }) as any,
)
