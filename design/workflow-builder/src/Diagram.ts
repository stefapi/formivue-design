import { h } from 'vue'
import type { WorkflowGraph } from '@formivue/workflow'
import type { translate } from './labels'

// Keep layout independent of the executable document. Back edges travel
// on the left, forward edges on the right, with a lane for each link.
export function diagram(
  doc: WorkflowGraph,
  source: string | null,
  linking: boolean,
  select: (id: string | null) => void,
  t: ReturnType<typeof translate>,
) {
  const nodes = [
    { id: null, name: t('start'), role: '', kind: undefined },
    ...doc.steps,
  ]
  const rows = new Map(nodes.map((n, i) => [n.id, i]))
  const y = (id: string | null) => 44 + 92 * rows.get(id)
  const lanes = [0, 0]
  const paths = doc.transitions.map((edge, index) => {
    const backwards = y(edge.to) <= y(edge.from)
    const dir = backwards ? -1 : 1
    const lane = lanes[backwards ? 0 : 1]++
    const x = dir * 88
    const outer = dir * (117 + lane * 26)
    const a = y(edge.from) - 10
    const b = y(edge.to) + 10
    const selected = edge.from === source
    const color = selected ? '#11776b' : '#8495a8'
    return h('g', { fill: color }, [
      h('title', [
        t(edge.on),
        edge.when &&
          ' · ' +
            edge.when.field +
            ' ' +
            t(edge.when.operator) +
            ' ' +
            String(edge.when.value),
        edge.limit && ' × ' + edge.limit,
      ]),
      h('path', {
        d: `M ${x} ${a} H ${outer} V ${b} H ${x}`,
        fill: 'none',
        stroke: color,
        'stroke-width': selected ? 2.5 : 1.5,
        'stroke-dasharray': edge.when ? '5 3' : undefined,
        'stroke-linejoin': 'round',
      }),
      h('path', { d: `M ${x} ${b} l ${dir * 8} -5 v 10 Z` }),
      h('circle', { cx: outer, cy: (a + b) / 2, r: 10 }),
      h(
        'text',
        {
          x: outer,
          y: (a + b) / 2 + 4,
          'text-anchor': 'middle',
          fill: 'white',
          'font-size': 11,
        },
        String(index + 1),
      ),
    ])
  })
  const center = 138 + Math.max(0, lanes[0] - 1) * 26
  const width = center + 138 + Math.max(0, lanes[1] - 1) * 26
  const height = 92 * nodes.length
  return h('div', { class: 'fv-wf-map' }, [
    h(
      'div',
      {
        style: {
          position: 'relative',
          width: width + 'px',
          height: height + 'px',
          margin: 'auto',
        },
      },
      [
        h(
          'svg',
          { width, height, style: { maxWidth: 'none' }, 'aria-hidden': 'true' },
          [h('g', { transform: 'translate(' + center + ' 0)' }, paths)],
        ),
        ...nodes.map((node) =>
          h(
            'button',
            {
              key: node.id ?? '',
              type: 'button',
              class: 'fv-wf-node',
              style: { top: y(node.id) - 29 + 'px', left: center - 88 + 'px' },
              'aria-pressed': source === node.id,
              disabled: linking && node.id === null,
              onClick: () => select(node.id),
            },
            [
              h('strong', node.name || node.id),
              node.kind
                ? h('small', t(node.kind))
                : node.role && h('small', node.role),
            ],
          ),
        ),
      ],
    ),
  ])
}
