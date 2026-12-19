import { h } from 'vue'

const icons = {
  language:
    'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z',
  rules:
    'M9 6h12M9 12h12M9 18h12M2 5l1.5 1.5L6 3.5M2 11l1.5 1.5L6 9.5M2 17l1.5 1.5L6 15.5',
  simulate: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8.5v7l5-3.5Z',
  connectors: 'M8 8V3m8 5V3M5 8h14v3a7 7 0 0 1-14 0zM12 18v3',
  workflow:
    'M3 3h7v6H3zM14 15h7v6h-7zM6.5 9v6a3 3 0 0 0 3 3H14M14 6h6m-3-3 3 3-3 3',
}

export const businessIcon = (tool: keyof typeof icons) =>
  h(
    'svg',
    {
      'aria-hidden': true,
      width: 21,
      height: 21,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    [h('path', { d: icons[tool] })],
  )

export function businessButton(
  tool: keyof typeof icons,
  title: string,
  onClick: () => void,
  count?: number,
  disabled = false,
) {
  const label = count === undefined ? title : title + ' (' + count + ')'
  return h(
    'button',
    {
      type: 'button',
      class: 'business-tool',
      title: label,
      'aria-label': label,
      'aria-haspopup': 'dialog',
      'data-tool': tool,
      'data-count': count || undefined,
      disabled,
      onClick,
    },
    [
      businessIcon(tool),
      h('span', { class: 'business-tool-label' }, title),
      count === undefined
        ? null
        : h('span', { class: 'sr-only' }, ' (' + count + ')'),
    ],
  )
}
