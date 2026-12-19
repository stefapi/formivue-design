import { defineComponent, h, ref, shallowRef, watch, type PropType } from 'vue'
import { toJS } from '@formivue/reactive'
import type { TreeNode } from '@formivue-design/core'
import {
  simulateReactions,
  reactionEffects,
  type ReactionField,
  type ReactionEffect,
  type ReactionWriter,
  type DeclarativeReactions,
} from '@formivue/json-schema'
import { translate } from './labels'

export function replayFields(
  root: TreeNode,
  connectors?: ReactionField['connectors'],
  draft?: { node: TreeNode; document: DeclarativeReactions },
) {
  const fields: ReactionField[] = []
  const addresses = new Map<string, string>()
  function visit(node: TreeNode, prefix: string[], address: string[]) {
    const { type, name } = node.props
    const skip =
      node === root ||
      type === 'void' ||
      (type === 'object' && node.parent?.props.type === 'array')
    const parts = skip ? prefix : [...prefix, name || node.id]
    const next = node === root ? address : [...address, name || node.id]
    if (!skip && !parts.includes('*'))
      addresses.set(next.join('.'), parts.join('.'))
    const document =
      node === draft?.node
        ? draft.document
        : node.props['x-declarative-reactions']
    if (document && parts.length)
      fields.push({
        path: parts.join('.'),
        document: toJS(document),
        connectors,
      })
    for (const child of node.children)
      visit(child, type === 'array' ? [...parts, '*'] : parts, next)
  }
  visit(root, [], [])
  // A replay has data but no mounted fields to resolve layout addresses.
  // Keep the original document intact for the editor and export.
  for (const field of fields) {
    field.document = JSON.parse(
      JSON.stringify(field.document, (_, value) => {
        if (
          value?.kind === 'ref' &&
          value.scope === 'field' &&
          addresses.has(value.path)
        )
          return { ...value, path: addresses.get(value.path) }
        return value
      }),
    )
  }
  return fields
}
export const writerProp = Array as PropType<readonly ReactionWriter[]>
export const ReactionReplay = defineComponent({
  props: {
    fields: { type: Array as PropType<ReactionField[]>, required: true },
    writers: writerProp,
    locale: String,
    initial: Object as PropType<Record<string, unknown>>,
  },
  setup(props) {
    const sample = ref(
      JSON.stringify(
        {
          values: props.initial ?? {},
          properties: {},
          published: {},
          responses: {},
        },
        null,
        2,
      ),
    )
    const event = ref<ReactionEffect | 'observe'>('observe')
    const result = shallowRef<ReturnType<typeof simulateReactions>>()
    const invalid = ref(false)
    watch([sample, event, () => props.fields, () => props.writers], () => {
      result.value = undefined
      invalid.value = false
    })
    function replay() {
      try {
        const data = JSON.parse(sample.value)
        result.value = simulateReactions(
          props.fields,
          data,
          event.value,
          props.writers,
        )
        invalid.value = false
      } catch {
        result.value = undefined
        invalid.value = true
      }
    }
    const show = (v: unknown) => h('code', JSON.stringify(v) ?? '—')
    return () => {
      const t = translate(props.locale)
      const report = result.value
      return h('section', { class: 'fv-rx-replay' }, [
        h('p', t('offlineHint')),
        h('small', props.fields.map((f) => f.path).join(' · ')),
        h('textarea', {
          'aria-label': t('sample'),
          value: sample.value,
          spellcheck: false,
          onInput: (e: Event) =>
            (sample.value = (e.target as HTMLTextAreaElement).value),
        }),
        h('div', [
          h(
            'select',
            {
              'aria-label': t('trigger'),
              value: event.value,
              onChange: (e: Event) =>
                (event.value = (e.target as HTMLSelectElement)
                  .value as typeof event.value),
            },
            (['observe', ...reactionEffects] as const).map((key) =>
              h('option', { value: key }, t(key)),
            ),
          ),
          h('button', { type: 'button', onClick: replay }, t('replay')),
        ]),
        invalid.value && h('p', { role: 'alert' }, t('badSample')),
        report &&
          h('div', { 'aria-live': 'polite' }, [
            ...report.diagnostics.map(({ code, keys }) =>
              h('p', { class: 'fv-rx-alert' }, [
                h('strong', t(code)),
                ' · ' + keys.join(' → '),
              ]),
            ),
            !report.trace.length && h('p', t('none')),
            ...report.trace.map(({ id, branch, reads, writes, issue }, i) =>
              h('article', [
                h('strong', [
                  i + 1 + '. ' + id,
                  branch ? ' · ' + t(branch) : '',
                ]),
                issue &&
                  h(
                    'p',
                    { class: 'fv-rx-alert' },
                    issue === 'mock' ? t('mock') : issue,
                  ),
                ...reads.map(({ key, value }) =>
                  h('div', [h('small', t('read') + ' · ' + key), show(value)]),
                ),
                ...writes.map(({ key, before, after }) =>
                  h('div', [
                    h('b', key),
                    h('small', t('before')),
                    show(before),
                    ' → ',
                    h('small', t('after')),
                    show(after),
                  ]),
                ),
              ]),
            ),
          ]),
      ])
    }
  },
})
