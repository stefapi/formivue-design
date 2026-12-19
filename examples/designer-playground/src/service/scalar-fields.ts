import { isRulePath } from '@formivue/rules'
import type { ISchema } from '@formivue/vue'
interface ScalarField {
  path: string
  label: string
  component: string
  type: 'string' | 'boolean' | 'number'
}
export function scalarFields(
  schema: ISchema,
  prefix = '',
  onContainer?: (
    path: string,
    type: 'object' | 'array',
    component: string,
  ) => void,
): ScalarField[] {
  return Object.entries(schema?.properties ?? {}).flatMap(
    ([name, child]): ScalarField[] => {
      if (child.type === 'void') return scalarFields(child, prefix, onContainer)
      const path = prefix + name
      if (!isRulePath(path)) return []
      if (child.type === 'array' || child.type === 'object')
        onContainer?.(path, child.type, String(child['x-component'] ?? ''))
      if (child.type === 'object')
        return scalarFields(child, path + '.', onContainer)
      if (child.type === 'array') {
        const item = child.items
        return item && typeof item === 'object' && !Array.isArray(item)
          ? scalarFields(item, path + '.*.')
          : []
      }
      return [
        {
          path,
          component: String(child['x-component'] ?? ''),
          label: typeof child.title === 'string' ? child.title : name,
          type:
            child.type === 'number' || child.type === 'integer'
              ? 'number'
              : child.type === 'boolean'
                ? 'boolean'
                : 'string',
        },
      ]
    },
  )
}
