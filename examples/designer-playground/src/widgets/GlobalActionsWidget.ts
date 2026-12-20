import {
  defineComponent,
  h,
  ref,
  toRaw,
  type PropType,
  type Component,
} from 'vue'
import { observer } from '@formivue/reactive-vue'
import type { TreeNode } from '@formivue-design/core'
import { Dialog, Button } from '@formivue-design/vue-ui'
import {
  simpleActions,
  findActionUsages,
  type ISettingFormProps,
} from '@formivue-design/vue-settings-form'
import { type ActionLibrary } from '@formivue/actions'
import { exampleLocale, message } from '../../../shared/language'

export const GlobalActionsWidget = observer(
  defineComponent({
    name: 'GlobalActionsWidget',
    props: {
      tree: { type: Object as PropType<TreeNode>, required: true },
      manager: {
        type: [Object, Function] as PropType<Component>,
        required: true,
      },
      settings: {
        type: Function as PropType<() => ISettingFormProps>,
        required: true,
      },
    },
    emits: { navigate: (id: string) => !!id },
    setup(props, { emit }) {
      const open = ref(false)
      const editing = ref(false)
      return () => {
        const title = message([
          'Global actions',
          'Actions globales',
          'Acciones globales',
        ])
        const tree = props.tree
        const library: ActionLibrary = tree.props['x-action-library'] ?? {
          version: 1,
          actions: [],
        }
        const settings = open.value && props.settings()
        const usages = open.value ? findActionUsages(tree) : []
        const context = settings && {
          locale: exampleLocale.value,
          fields: simpleActions.targets(tree),
          host: settings.actionHost,
          workflow: settings.actionWorkflow,
          connectors: settings.actionConnectors,
          rules: settings.actionRules,
          sources: settings.actionSources,
        }
        return h('div', { class: 'inline-flex shrink-0' }, [
          h(
            Button,
            {
              size: 'small',
              type: 'text',
              'data-global-open': '',
              'aria-haspopup': 'dialog',
              onClick: () => {
                open.value = true
              },
            },
            () =>
              title +
              (library.actions.length ? ' · ' + library.actions.length : ''),
          ),
          open.value &&
            h(
              Dialog,
              {
                open: true,
                title,
                closable: !editing.value,
                style: { width: 'min(70rem,96vw)' },
                'data-global-dialog': '',
                onCancel: () => {
                  if (!editing.value) open.value = false
                },
              },
              () =>
                h(toRaw(props.manager), {
                  key: tree.id,
                  library,
                  context,
                  usages,
                  onEditing: (value: boolean) => {
                    editing.value = value
                  },
                  onNavigate: (id: string) => {
                    open.value = false
                    emit('navigate', id)
                  },
                  onApply: (next: ActionLibrary) =>
                    tree.setProps({ 'x-action-library': next }),
                }),
            ),
        ])
      }
    },
  }),
)
