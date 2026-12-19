import { compileDeclarativeReactions } from '@formivue/json-schema'
import { monacoProp, useReactionText } from './source'
import {
  computed,
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  toRaw,
  watch,
  type PropType,
  type VNodeChild,
} from 'vue'
import {
  StructureTree,
  type StructurePropertyContext,
  type StructureTreeHandle,
} from '@formivue-design/structure-editor/vue'
import {
  VariablePicker,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import type {
  StructureCommand,
  StructureDraft,
  StructureNode,
} from '@formivue-design/structure-editor'
import { type Expression, ExpressionBuilder } from '../expressions'
import { targetType } from '../reaction-structure/model'
import { literal, reference } from '../expressions/model'
import {
  actionSeed,
  actionTypes,
  branchSeed,
  conditionSeed,
  createReactionSession,
  dependencySeed,
  item,
  reactionSources,
  type ReactionAction,
  type ReactionContext,
  type ReactionDetails,
  type ReactionDocument,
  type ReactionNodeValue,
} from '../reaction-structure'
import {
  fieldContext,
  availableSources,
  reactionTemplate,
  type Template,
} from './templates'
import { translate } from './labels'
export { fieldContext, reactionTemplate, type Template }

type Row = StructureDraft<ReactionNodeValue>
export function button(
  text: string,
  click: () => void,
  disabled = false,
  primary = false,
) {
  return h(
    'button',
    {
      type: 'button',
      onClick: click,
      disabled,
      class: primary ? 'fv-rx-primary' : undefined,
    },
    text,
  )
}
function select(
  label: string,
  current: string,
  choices: readonly string[],
  set: (value: string) => void,
) {
  return h('label', [
    label,
    h(
      'select',
      {
        value: current,
        'aria-label': label,
        onChange: (e: Event) => set((e.target as HTMLSelectElement).value),
      },
      choices.map((value) => h('option', { value }, value)),
    ),
  ])
}

export const ReactionEditor = defineComponent({
  name: 'ReactionEditor',
  props: {
    embedded: Boolean,
    loadMonaco: monacoProp,
    remote: Boolean,
    initial: Object as PropType<ReactionDocument>,
    context: { type: Object as PropType<ReactionContext>, required: true },
  },
  emits: {
    confirm: (document: ReactionDocument) => !!document,
    cancel: () => true,
  },
  setup(props, { emit, expose }) {
    const context = { ...props.context }
    let session = createReactionSession(
      toRaw(props.initial) ?? reactionTemplate('blank'),
      context,
    )
    const tree = ref<StructureTreeHandle>()
    const root = shallowRef(session.root)
    const selected = ref(root.value.id)
    const template = ref<Template>('visibility')
    const templateSource = shallowRef<VariableSource>()
    const pending = ref(false)
    const rejected = ref(false)
    const expressionInvalid = ref(false)
    const version = ref(0)
    const rows = computed(() => {
      const index = new Map<string, Row>()
      const visit = (row: Row) => {
        index.set(row.id, row)
        row.children.forEach(visit)
      }
      visit(session.draft)
      return {
        index,
        dependencies: index
          .get(root.value.children[0].id)
          .children.flatMap((row) =>
            row.value.kind === 'dependency' ? [row.value.dependency] : [],
          ),
      }
    })
    const inputs = computed(() =>
      reactionSources(rows.value.dependencies, props.context),
    )
    watch(
      () => props.context,
      (next) => {
        pending.value = false
        if (
          (template.value === 'calculation' || template.value === 'total') &&
          next.valueType &&
          next.valueType !== 'unknown' &&
          next.valueType !== 'number'
        )
          template.value = 'visibility'
        context.locale = next.locale
        context.sources = next.sources
        context.valueType = next.valueType
        session.refresh()
        root.value = session.root
      },
      { deep: true },
    )
    const columns = computed(() =>
      inputs.value.filter((s) => s.type === 'number' && s.path.includes('.*.')),
    )
    const candidates = computed(() =>
      template.value === 'total'
        ? columns.value
        : availableSources(props.context).filter(
            (s) => template.value === 'visibility' || s.type === 'number',
          ),
    )
    const source = computed(
      () =>
        candidates.value.find(
          (v) =>
            v.scope === templateSource.value?.scope &&
            v.path === templateSource.value?.path,
        ) ?? candidates.value[0],
    )
    function apply() {
      session = createReactionSession(
        reactionTemplate(template.value, source.value),
        context,
      )
      root.value = session.root
      selected.value =
        root.value.children.find((n) => n.kind === 'condition')?.id ??
        root.value.children[1].id
      version.value++
      pending.value = false
      rejected.value = false
    }
    function dispatch(command: StructureCommand<ReactionNodeValue>) {
      if (expressionInvalid.value || text?.error.value)
        return { status: 'rejected' as const, reason: 'invalid-source' }
      const result = session.dispatch(command)
      rejected.value = result.status === 'rejected'
      if (result.status !== 'rejected') {
        root.value = session.root
        if (command.type === 'add' || command.type === 'remove')
          selected.value = result.id
      }
      pending.value = false
      return result
    }
    function hasAction() {
      return root.value.children.some(
        (node) => node.kind === 'branch' && node.children.length,
      )
    }
    function replace(document: ReactionDocument) {
      session.replace(document)
      root.value = session.root
      if (!rows.value.index.has(selected.value)) selected.value = root.value.id
      pending.value = false
      rejected.value = false
      expressionInvalid.value = false
    }
    const current = computed(() =>
      hasAction() && session.valid && !pending.value && !expressionInvalid.value
        ? session.document
        : undefined,
    )
    const text = props.embedded
      ? undefined
      : useReactionText<ReactionDocument>(
          {
            get locale() {
              return props.context.locale
            },
            get loadMonaco() {
              return props.loadMonaco
            },
          },
          () => current.value,
          (value) => {
            compileDeclarativeReactions({
              version: 1,
              entries: [{ reaction: value }],
            })
            replace(value)
          },
        )
    function confirm() {
      if (expressionInvalid.value || text?.error.value) return
      session.refresh()
      root.value = session.root
      if (!session.valid) {
        nextTick(() => tree.value?.focusFirstError())
        return
      }
      if (!hasAction()) {
        selected.value = root.value.children.find((n) => n.kind === 'branch').id
        return
      }
      emit('confirm', session.document)
    }
    expose({
      replace,
      snapshot() {
        return (hasAction() || props.remote) &&
          session.valid &&
          !pending.value &&
          !expressionInvalid.value
          ? session.document
          : undefined
      },
      review() {
        if (!pending.value) confirm()
      },
    })
    function inspector({
      node,
      can,
      field,
    }: StructurePropertyContext): VNodeChild[] {
      const t = translate(context.locale)
      const { id, children } = node
      const value = rows.value.index.get(id)?.value
      if (!value) return []
      const details = (node as StructureNode<ReactionDetails>).details
      const controls: VNodeChild[] = []
      const edit = (value: ReactionNodeValue) =>
        dispatch({ type: 'edit', id, value })
      const add = details.add
      if (can('add') && add) {
        const choices = availableSources(context)
        const unavailable = add === 'dependency' && !choices.length
        controls.push(
          button(
            t(add),
            () => {
              if (add === 'action') {
                const property =
                  (
                    Object.keys(actionTypes) as ReactionAction['property'][]
                  ).find(
                    (property) => !children.some((n) => n.label === property),
                  ) ?? 'visible'
                dispatch({
                  type: 'add',
                  id,
                  slot: item(children.length),
                  node: actionSeed({
                    property,
                    value: literal(targetType(property, context)),
                  }),
                })
              } else if (add === 'dependency') {
                let i = 1
                while (
                  rows.value.dependencies.some((d) => d.name === 'input' + i)
                )
                  i++
                dispatch({
                  type: 'add',
                  id,
                  slot: item(children.length),
                  node: dependencySeed({
                    name: 'input' + i,
                    source: reference(choices[0]),
                  }),
                })
              } else {
                const seed =
                  add === 'when'
                    ? conditionSeed(literal('boolean'))
                    : branchSeed('otherwise')
                dispatch({ type: 'add', id, node: seed, slot: seed.slot })
              }
            },
            unavailable,
            true,
          ),
        )
        if (unavailable) controls.push(h('small', t('noSource')))
      }
      if (can('edit')) {
        if (value.kind === 'dependency') {
          const d = value.dependency
          const property = d.property ?? 'value'
          const properties = new Set([
            property,
            ...context.sources
              .filter((s) => s.scope !== 'dependency')
              .map((s) => s.property ?? 'value'),
          ])
          controls.push(
            h('label', [
              t('alias'),
              h('input', {
                ...field('name'),
                value: d.name,
                onInput: (e: Event) =>
                  edit({
                    kind: 'dependency',
                    dependency: {
                      ...d,
                      name: (e.target as HTMLInputElement).value,
                    },
                  }),
              }),
            ]),
            select(t('property'), property, [...properties], (property) =>
              edit({ kind: 'dependency', dependency: { ...d, property } }),
            ),
            h(VariablePicker, {
              ...field('source'),
              label: t('source'),
              locale: context.locale,
              current: d.source,
              sources: availableSources(context, property),
              onSelect: (s: VariableSource) =>
                edit({
                  kind: 'dependency',
                  dependency: { ...d, source: reference(s) },
                }),
            }),
          )
        } else if (value.kind === 'action') {
          controls.push(
            select(
              t('property'),
              value.property,
              Object.keys(actionTypes),
              (property) =>
                edit({
                  kind: 'action',
                  property: property as ReactionAction['property'],
                }),
            ),
            button(t('expression'), () => {
              selected.value = children[0].id
            }),
          )
        } else if (value.kind === 'expression' || value.kind === 'condition') {
          controls.push(
            h(ExpressionBuilder, {
              key: id,
              loadMonaco: props.loadMonaco,
              onSourceInvalid: (invalid: boolean) =>
                (expressionInvalid.value = invalid),
              ...field('expression'),
              tabindex: -1,
              locale: context.locale,
              expectedType: details.expectedType,
              sources: inputs.value,
              modelValue: value.expression,
              'onUpdate:modelValue': (expression: Expression) =>
                edit({ kind: value.kind, expression }),
            }),
          )
        }
      }
      if (can('remove'))
        controls.push(
          button(t('remove'), () => dispatch({ type: 'remove', id })),
        )
      if (!controls.length) controls.push(h('small', t('info')))
      return controls
    }
    return () => {
      const t = translate(props.context.locale)
      const kinds: Template[] = ['blank', 'visibility', 'threshold']
      if (
        !context.valueType ||
        context.valueType === 'number' ||
        context.valueType === 'unknown'
      ) {
        kinds.push('calculation')
        if (columns.value.length) kinds.push('total')
      }
      const ready = template.value === 'blank' || !!source.value
      return h(
        'section',
        {
          class: props.embedded ? 'fv-rx-single' : 'fv-rx',
          'aria-label': t('title'),
        },
        [
          !props.embedded && h('p', { class: 'fv-rx-note' }, t('note')),
          h(
            'div',
            {
              class: 'fv-rx-templates',
              inert: expressionInvalid.value || !!text?.error.value,
            },
            [
              h('label', [
                t('template'),
                h(
                  'select',
                  {
                    'aria-label': t('template'),
                    value: template.value,
                    onChange: (e: Event) => {
                      template.value = (e.target as HTMLSelectElement)
                        .value as Template
                      pending.value = false
                    },
                  },
                  kinds.map((k) => h('option', { value: k }, t(k))),
                ),
              ]),
              template.value !== 'blank' &&
                (ready
                  ? h(VariablePicker, {
                      label: t('source'),
                      locale: context.locale,
                      sources: candidates.value,
                      current: source.value,
                      onSelect: (v: VariableSource) => {
                        templateSource.value = v
                        pending.value = false
                      },
                    })
                  : h('small', t('noSource'))),
              pending.value
                ? h('span', { role: 'alert' }, [
                    t('replace'),
                    button(t('yes'), apply, !ready),
                    button(t('cancel'), () => {
                      pending.value = false
                    }),
                  ])
                : button(
                    t('apply'),
                    () => {
                      if (
                        root.value.children.length > 2 ||
                        rows.value.dependencies.length ||
                        hasAction()
                      )
                        pending.value = true
                      else apply()
                    },
                    !ready,
                  ),
            ],
          ),
          h(
            StructureTree,
            {
              ref: tree,
              inert: !!text?.error.value,
              navigationLocked: expressionInvalid.value,
              key: version.value,
              root: root.value,
              locale: context.locale,
              selectedId: selected.value,
              'onUpdate:selectedId': (id: string) => (selected.value = id),
              dispatch,
              properties: true,
            },
            { properties: inspector },
          ),
          rejected.value && h('p', { role: 'alert' }, t('rejected')),
          props.embedded
            ? !props.remote &&
              !hasAction() &&
              h('small', { role: 'status' }, t('noAction'))
            : h('div', { class: 'fv-rx-footer' }, [
                !hasAction() && h('small', { role: 'status' }, t('noAction')),
                expressionInvalid.value
                  ? h('span', { role: 'alert' }, t('fixText'))
                  : text.render(current.value, reactionTemplate('blank')),
                button(t('cancel'), () => emit('cancel')),
                button(
                  session.valid ? t('confirm') : t('invalid'),
                  confirm,
                  expressionInvalid.value ||
                    !!text.error.value ||
                    pending.value ||
                    (!hasAction() && session.valid),
                  true,
                ),
              ]),
        ],
      )
    }
  },
})
