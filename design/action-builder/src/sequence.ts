import { actionLimits } from '@formivue/actions'
import { h, nextTick, ref, type VNode } from 'vue'
import type { StructureNode } from '@formivue-design/structure-editor'
import type {
  TreeCommand,
  TreeResult,
} from '@formivue-design/structure-editor/vue'
import {
  ActionCatalog,
  stepTools,
  type StepEdit,
} from '@formivue-design/vue-settings-form'
import { language, translate } from './labels'
import type { Context, Kind } from './model'

function pathTo(node: StructureNode, id: string): StructureNode[] | undefined {
  if (node.id === id) return [node]
  for (const child of node.children) {
    const path = pathTo(child, id)
    if (path) return [node, ...path]
  }
}
function container(node: StructureNode) {
  return (
    node.kind === 'list' || node.kind === 'sequence' || node.kind === 'parallel'
  )
}

export function useSequence(
  context: Context,
  state: {
    root: () => StructureNode
    selected: () => string
    select: (id: string) => void
    dispatch: (command: TreeCommand) => TreeResult
    add: (parent: string, kind: Kind) => boolean
    createGlobal?: (parent: string) => void
    otherSteps: number
    locked: () => boolean
    inspector: (node: StructureNode) => VNode
  },
) {
  const panel = ref<HTMLElement>()
  const picker = ref<HTMLDetailsElement>()
  const message = ref('')
  function announce(text: string) {
    message.value = ''
    nextTick(() => {
      message.value = text
    })
  }
  function focus(index?: number) {
    nextTick(() => {
      const area = panel.value
      if (!area) return
      const rows = area.querySelectorAll<HTMLElement>(':scope > ol > li')
      const row =
        index === undefined
          ? (area.querySelector<HTMLElement>(':scope > ol > [data-current]') ??
            rows[0])
          : rows[index]
      const target =
        row?.querySelector<HTMLElement>(
          '[data-step-operation="edit"]:enabled',
        ) ??
        picker.value?.querySelector('summary') ??
        area.querySelector<HTMLElement>('[data-sequence-back]:enabled')
      target?.focus()
    })
  }
  function run(parent: StructureNode, { index, operation }: StepEdit) {
    const node = parent.children[index]
    if (!node || state.locked() || node.slot.kind !== 'item') return
    if (operation === 'edit') {
      state.select(node.id)
    } else {
      const id = node.id
      const result = state.dispatch(
        operation === 'duplicate'
          ? { type: 'duplicate', id, slot: node.slot, at: index + 1 }
          : operation === 'remove'
            ? { type: 'remove', id }
            : {
                type: 'reorder',
                id,
                at: index + (operation === 'up' ? -1 : 1),
              },
      )
      if (result.status === 'rejected') return
      const remove = operation === 'remove'
      const total =
        parent.children.length +
        (remove ? -1 : operation === 'duplicate' ? 1 : 0)
      const position = remove
        ? Math.min(index, total - 1)
        : index + (operation === 'up' ? -1 : 1)
      state.select(remove || container(node) ? parent.id : result.id)
      const t = translate(context.locale)
      announce(
        t(
          remove
            ? 'removedStep'
            : operation === 'duplicate'
              ? 'copiedStep'
              : 'movedStep',
        ) +
          ' · ' +
          node.label +
          ' · ' +
          (remove ? t('stepCount') + ' ' + total : position + 1 + '/' + total),
      )
      focus(position)
      return
    }
    focus()
  }
  function render() {
    const t = translate(context.locale)
    const root = state.root()
    const path = pathTo(root, state.selected()) ?? [root]
    const selected = path[path.length - 1]
    const group = container(selected) ? selected : path[path.length - 2]
    const trail = path.slice(0, path.indexOf(group) + 1)
    const depth = 1 + trail.filter((item) => item.kind !== 'list').length
    const problems: StructureNode[] = []
    let count = state.otherSteps
    function visit(node: StructureNode) {
      if (node.kind !== 'list') count++
      if (node.diagnostics.length) problems.push(node)
      node.children.forEach(visit)
    }
    visit(root)
    const full = count >= actionLimits.steps || depth > actionLimits.depth
    function navigate(id: string) {
      state.select(id)
      focus()
    }
    function pathHasIssue(node: StructureNode): boolean {
      return !!node.diagnostics.length || node.children.some(pathHasIssue)
    }
    const locked = state.locked()
    const issues = (node: StructureNode) =>
      node.diagnostics.map((d) =>
        h('small', { class: 'fv-step-error' }, d.message),
      )
    return h('div', { ref: panel, 'data-action-sequence': '' }, [
      h(
        'nav',
        { 'aria-label': t('path'), 'data-sequence-path': '' },
        path.map((item, index) => {
          const title =
            (item.slot.kind === 'item' ? item.slot.index + 1 + '. ' : '') +
            (item.label || item.kind)
          return item === selected
            ? h('strong', { 'aria-current': 'step' }, title)
            : h(
                'button',
                {
                  type: 'button',
                  key: item.id,
                  'data-sequence-back': index,
                  disabled: locked,
                  onClick: () => navigate(item.id),
                },
                title,
              )
        }),
      ),
      h(
        'small',
        { 'data-sequence-limits': '' },
        t('depth') +
          ' ' +
          depth +
          '/' +
          actionLimits.depth +
          ' · ' +
          t('stepCount') +
          ' ' +
          count +
          '/' +
          actionLimits.steps,
      ),
      problems.length > 0 &&
        h(
          'button',
          {
            type: 'button',
            class: 'fv-step-error',
            'data-sequence-error': '',
            disabled: locked,
            onClick: () => {
              const next =
                problems[(problems.indexOf(selected) + 1) % problems.length]
              navigate(next.id)
            },
          },
          t('nestedError') + ' · ' + problems.length,
        ),
      h('strong', {}, group.label + ' · ' + group.children.length),
      h(
        'span',
        {
          class: 'fv-actions-announcement',
          role: 'status',
          'aria-atomic': 'true',
        },
        message.value,
      ),
      group.children.length > 1 &&
        h('small', { class: 'fv-actions-hint' }, t('moveHint')),
      ...issues(group),
      h(
        'ol',
        group.children.map((node, index) => {
          const current = node.id === selected.id
          const title = node.label || node.kind
          return h(
            'li',
            {
              key: node.id,
              'data-current': current ? '' : undefined,
            },
            [
              h('strong', [index + 1 + ' · ' + title]),
              stepTools(
                index,
                group.children.length,
                language(context.locale),
                (edit) => run(group, edit),
                locked,
              ),
              ...issues(node),
              current && state.inspector(node),
              (node.kind === 'condition' || node.kind === 'try') &&
                h(
                  'div',
                  { class: 'fv-inline-branches' },
                  node.children.map((branch) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        key: branch.id,
                        disabled: locked,
                        'data-action-branch':
                          branch.slot.kind === 'fixed'
                            ? branch.slot.name
                            : undefined,
                        'data-invalid': pathHasIssue(branch) ? '' : undefined,
                        onClick: () => navigate(branch.id),
                      },
                      [
                        h('span', branch.label),
                        h('strong', branch.children.length + ' →'),
                        ...issues(branch),
                      ],
                    ),
                  ),
                ),
            ],
          )
        }),
      ),
      full && h('small', { class: 'fv-step-error' }, t('limit')),
      !locked &&
        !full &&
        h(
          'details',
          { key: group.id, ref: picker, open: !group.children.length },
          [
            h('summary', '+ ' + t('add')),
            state.createGlobal &&
              h(
                'button',
                {
                  type: 'button',
                  'data-global-create': '',
                  onClick: () => state.createGlobal(group.id),
                },
                t('sharedNew'),
              ),
            h(ActionCatalog, {
              context: {
                ...context,
                leafOnly:
                  depth === actionLimits.depth ||
                  count + 1 === actionLimits.steps,
              },
              locale: context.locale,
              onChoose: (kind: Kind) => {
                if (state.add(group.id, kind))
                  announce(t('addedStep') + ' · ' + (group.children.length + 1))
                if (picker.value) picker.value.open = false
                focus()
              },
            }),
          ],
        ),
    ])
  }
  return { render, run, focus }
}
