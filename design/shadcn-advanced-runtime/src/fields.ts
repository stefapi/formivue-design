import { isVNode } from 'vue'
import { mapProps } from '@formivue/vue'
export type ChoiceValue = string | number
export interface AdvancedOption {
  icon?: string
  image?: string
  description?: string
  value: ChoiceValue
  label?: string
  disabled?: boolean
}

function titleText(title: unknown): string | undefined {
  if (typeof title === 'string') return title
  if (Array.isArray(title))
    return title.map(titleText).filter(Boolean).join(' ') || undefined
  if (isVNode(title)) return titleText(title.children)
}

export const labelFromField = mapProps((props, field) => ({
  'aria-label': props['aria-label'] ?? titleText(field.title),
}))
export const optionsFromField = mapProps((props, field) => ({
  options:
    'dataSource' in field && field.dataSource?.length
      ? field.dataSource.map((option) =>
          typeof option === 'object' && option !== null
            ? option
            : { value: option },
        )
      : props['options'],
}))
