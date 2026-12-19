import { computed, h, nextTick, ref, useId, type VNode } from 'vue'
import type {
  StructureCapability,
  StructureDiagnostic,
  StructureNode,
} from './projection'

const labels = {
  en: {
    properties: 'Properties',
    path: 'Path',
    root: 'Root',
    first: 'Go to first error',
    error: 'Error',
    warning: 'Warning',
    info: 'Information',
    issues: 'Diagnostics',
  },
  fr: {
    properties: 'Propriétés',
    path: 'Chemin',
    root: 'Racine',
    first: 'Aller à la première erreur',
    error: 'Erreur',
    warning: 'Avertissement',
    info: 'Information',
    issues: 'Diagnostics',
  },
  es: {
    properties: 'Propiedades',
    path: 'Ruta',
    root: 'Raíz',
    first: 'Ir al primer error',
    error: 'Error',
    warning: 'Advertencia',
    info: 'Información',
    issues: 'Diagnósticos',
  },
}
const levels = ['error', 'warning', 'info'] as const
type Level = (typeof levels)[number]
interface Entry {
  node: StructureNode
  text: string
  children: Entry[]
}
interface Problem {
  entry: Entry
  diagnostic: StructureDiagnostic
}
export interface StructurePropertyContext {
  node: StructureNode
  readOnly: boolean
  can: (action: StructureCapability) => boolean
  field: (name: string) => {
    'data-structure-field': string
    'aria-invalid'?: boolean
    'aria-describedby'?: string
  }
}
function pathText(node: StructureNode) {
  return node.path
    .map(
      (segment) =>
        '/' + String(segment).replaceAll('~', '~0').replaceAll('/', '~1'),
    )
    .join('')
}
export function useInspector(
  props: { locale: string; readOnly: boolean; properties: boolean },
  index: () => Entry,
  selected: () => Entry | undefined,
  navigate: (id: string) => void,
  focusTree: () => void,
  slots: { properties?: (context: StructurePropertyContext) => VNode[] },
) {
  const uid = useId()
  const panel = ref<HTMLElement>()
  const summary = ref<HTMLDetailsElement>()
  const t = computed(() =>
    props.locale.startsWith('fr')
      ? labels.fr
      : props.locale.startsWith('es')
        ? labels.es
        : labels.en,
  )
  const diagnostics = computed(() => {
    const problems: Problem[] = []
    const branches = new Map<string, Record<Level, number>>()
    function visit(entry: Entry) {
      const counts = { error: 0, warning: 0, info: 0 }
      for (const diagnostic of entry.node.diagnostics) {
        counts[diagnostic.severity]++
        problems.push({ entry, diagnostic })
      }
      for (const child of entry.children) {
        const nested = visit(child)
        for (const level of levels) counts[level] += nested[level]
      }
      branches.set(entry.node.id, counts)
      return counts
    }
    const total = visit(index())
    return {
      total,
      branches,
      problems,
      first: problems.find((p) => p.diagnostic.severity === 'error'),
    }
  })
  function jump({ entry, diagnostic }: Problem) {
    if (summary.value) summary.value.open = false
    navigate(entry.node.id)
    nextTick(() => {
      const target =
        diagnostic.field !== undefined
          ? Array.from(
              panel.value?.querySelectorAll<HTMLElement>(
                '[data-structure-field]',
              ) ?? [],
            ).find(
              (el) =>
                el.dataset.structureField === diagnostic.field &&
                !el.matches(':disabled'),
            )
          : diagnostic.severity === 'error'
            ? panel.value?.querySelector<HTMLElement>(
                '[aria-invalid="true"]:not(:disabled)',
              )
            : undefined
      if (target) {
        target.focus()
        if (target.ownerDocument.activeElement === target) return
      }
      focusTree()
    })
  }
  function focusFirstError() {
    const problem = diagnostics.value.first
    if (!problem) return false
    jump(problem)
    return true
  }
  function badge(node: StructureNode, collapsed: boolean) {
    const counts = collapsed
      ? diagnostics.value.branches.get(node.id)
      : undefined
    const parts = levels
      .map((level) => {
        const count =
          counts?.[level] ??
          node.diagnostics.filter((d) => d.severity === level).length
        return count ? { level, count } : undefined
      })
      .filter((part) => part !== undefined)
    if (!parts.length) return
    const label = parts
      .map((p) => t.value[p.level] + ' × ' + p.count)
      .join(', ')
    return h(
      'span',
      {
        class: 'fv-structure-badge',
        'data-severity': parts[0].level,
        role: 'img',
        'aria-label': label,
        title: label,
      },
      (parts[0].level === 'info' ? 'i ' : '! ') +
        parts.reduce((sum, p) => sum + p.count, 0),
    )
  }
  function renderSummary() {
    const { problems, first, total } = diagnostics.value
    if (!problems.length) return
    return h('div', { class: 'fv-structure-diagnostics' }, [
      h('details', { ref: summary }, [
        h('summary', [
          t.value.issues,
          ...levels
            .filter((level) => total[level])
            .map((level) =>
              h(
                'span',
                { 'data-severity': level },
                t.value[level] + ' × ' + total[level],
              ),
            ),
        ]),
        h(
          'ul',
          problems.map((problem) =>
            h('li', [
              h('button', { type: 'button', onClick: () => jump(problem) }, [
                h(
                  'strong',
                  { 'data-severity': problem.diagnostic.severity },
                  t.value[problem.diagnostic.severity],
                ),
                h(
                  'span',
                  problem.entry.text + ' · ' + problem.diagnostic.message,
                ),
                h('code', pathText(problem.entry.node) || t.value.root),
              ]),
            ]),
          ),
        ),
      ]),
      first
        ? h(
            'button',
            {
              class: 'fv-structure-first',
              type: 'button',
              onClick: focusFirstError,
            },
            t.value.first,
          )
        : null,
    ])
  }
  function renderPanel() {
    const entry = selected()
    if (
      !entry ||
      (!props.properties && !slots.properties && !entry.node.diagnostics.length)
    )
      return
    const { node, text } = entry
    const readOnly =
      props.readOnly ||
      !node.capabilities.some((c) => c !== 'inspect' && c !== 'expand')
    const context: StructurePropertyContext = {
      node,
      readOnly,
      can: (action) =>
        node.capabilities.includes(action) &&
        (!readOnly || action === 'inspect' || action === 'expand'),
      field: (name) => {
        const ids: string[] = []
        let invalid = false
        node.diagnostics.forEach((issue, i) => {
          if (issue.field === name) {
            ids.push(uid + '-' + i)
            if (issue.severity === 'error') invalid = true
          }
        })
        return {
          'data-structure-field': name,
          'aria-invalid': invalid || undefined,
          'aria-describedby': ids.join(' ') || undefined,
        }
      },
    }
    return h(
      'aside',
      {
        class: 'fv-structure-properties',
        ref: panel,
        'aria-labelledby': uid + '-title',
      },
      [
        h('div', { id: uid + '-title', class: 'fv-structure-heading' }, [
          h('span', t.value.properties),
          h('strong', text),
          h('code', node.kind),
        ]),
        h('div', { class: 'fv-structure-path' }, [
          t.value.path,
          h('code', pathText(node) || t.value.root),
        ]),
        slots.properties
          ? h(
              'fieldset',
              { key: node.id, disabled: readOnly, 'aria-label': text },
              slots.properties(context),
            )
          : null,
        h(
          'div',
          { role: 'status' },
          node.diagnostics.map(({ severity, message, code }, i) =>
            h(
              'div',
              {
                id: uid + '-' + i,
                'data-severity': severity,
                class: 'fv-structure-issue',
              },
              [
                h('strong', t.value[severity]),
                h('code', code),
                h('span', message),
              ],
            ),
          ),
        ),
      ],
    )
  }
  return { focusFirstError, badge, renderSummary, renderPanel }
}
