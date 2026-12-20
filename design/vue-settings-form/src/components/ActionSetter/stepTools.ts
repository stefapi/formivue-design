import { h } from 'vue'

const labels = {
  edit: ['Edit', 'Modifier', 'Editar'],
  up: ['Move up', 'Monter', 'Subir'],
  down: ['Move down', 'Descendre', 'Bajar'],
  duplicate: ['Duplicate', 'Dupliquer', 'Duplicar'],
  remove: ['Remove', 'Supprimer', 'Eliminar'],
}
export type StepEdit = {
  branch?: { owner: string; name: string }
  index: number
  operation: keyof typeof labels
}

export function stepTools(
  index: number,
  count: number,
  language: number,
  run: (edit: StepEdit) => void,
  locked = false,
) {
  const step = ['Step', 'Étape', 'Paso'][language] + ' ' + (index + 1)
  const shortcut = (direction: 'up' | 'down') =>
    direction === 'up' ? 'Alt+ArrowUp' : 'Alt+ArrowDown'
  return h(
    'div',
    {
      class: 'fv-step-tools',
      role: 'group',
      'aria-label': step,
      onKeydown: (event: KeyboardEvent) => {
        if (
          locked ||
          !event.altKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.metaKey ||
          event.isComposing
        )
          return
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
        event.preventDefault()
        event.stopPropagation()
        const up = event.key === 'ArrowUp'
        if (up ? index > 0 : index < count - 1)
          run({ index, operation: up ? 'up' : 'down' })
      },
    },
    (Object.keys(labels) as StepEdit['operation'][]).map((operation) => {
      const label = labels[operation][language]
      const disabled =
        locked ||
        (operation === 'up' && index === 0) ||
        (operation === 'down' && index === count - 1)
      return h(
        'button',
        {
          type: 'button',
          'data-step-operation': operation,
          'aria-label': label + ' · ' + step,
          'aria-keyshortcuts':
            operation === 'up' || operation === 'down'
              ? shortcut(operation)
              : undefined,
          title:
            operation === 'up' || operation === 'down'
              ? label + ' · ' + shortcut(operation)
              : label,
          disabled,
          onClick: () => run({ index, operation }),
        },
        operation === 'up' ? '↑' : operation === 'down' ? '↓' : label,
      )
    }),
  )
}
