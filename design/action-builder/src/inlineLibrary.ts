import { h, shallowRef, type Component } from 'vue'
import { type ActionLibrary, type GlobalAction } from '@formivue/actions'
import { callers, type GlobalActionUsage } from './manager'
import type { Context } from './model'
import { translate, type Label } from './labels'

export function useInlineLibrary(
  context: Context,
  props: {
    usages?: readonly GlobalActionUsage[]
    globals?: readonly GlobalAction[]
  },
  locked: () => boolean,
  insert: (parent: string, id: string) => void,
) {
  const pending = shallowRef<ActionLibrary>()
  const editing = shallowRef<{ id: string; parent?: string }>()
  const t = (key: Label) => translate(context.locale)(key)
  const actions = () => pending.value?.actions ?? props.globals ?? []
  function usage(id: string) {
    const related = callers(actions(), id)
    const parents = actions().filter((a) => a.id !== id && related.has(a.id))
    const uses = props.usages.filter((u) => related.has(u.action))
    return h('details', { 'data-global-usages': '' }, [
      h('summary', t('sharedUses') + ' · ' + (parents.length + uses.length)),
      h('ul', [
        ...parents.map((a) => h('li', a.name + ' · ' + a.id)),
        ...uses.map((u) =>
          h(
            'li',
            u.label +
              ' · ' +
              u.event +
              (u.action === id ? '' : ' → ' + u.action),
          ),
        ),
      ]),
    ])
  }
  function call(action: GlobalAction) {
    return h('section', { class: 'fv-shared-info' }, [
      usage(action.id),
      h(
        'button',
        {
          type: 'button',
          'data-global-definition': action.id,
          disabled: locked(),
          onClick: () => {
            editing.value = { id: action.id }
          },
        },
        t('sharedEdit'),
      ),
      h('small', t('sharedHint')),
    ])
  }
  function create(parent: string) {
    editing.value = { id: '', parent }
  }
  function render(manager: Component) {
    const target = editing.value
    if (!target) return
    const list = actions()
    return h('div', { class: 'fv-inline-definition' }, [
      h('strong', t('sharedTitle')),
      target.id && usage(target.id),
      target.id && h('small', t('sharedCycle')),
      h(manager, {
        focusId: target.id,
        conflict: locked(),
        library: { version: 1, actions: list },
        context,
        usages: props.usages,
        onApply: (next: ActionLibrary) => {
          if (locked()) return
          pending.value = next
          if (target.parent) {
            const created = next.actions.find(
              (a) => !list.some((old) => old.id === a.id),
            )
            if (created) insert(target.parent, created.id)
          }
        },
        onEditing: (active: boolean) => {
          if (!active) editing.value = undefined
        },
      }),
    ])
  }
  return { pending, editing, call, create, render }
}
