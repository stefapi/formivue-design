import { isRulePath } from '@formivue/rules'
import type { ISchema } from '@formivue/vue'
interface ScalarField {
  path: string
  label: string
  component: string
  type: 'string' | 'boolean' | 'number'
}
export function scalarFields(schema: ISchema, prefix = ''): ScalarField[] {
  return Object.entries(schema?.properties ?? {}).flatMap(
    ([name, child]): ScalarField[] => {
      if (child.type === 'void') return scalarFields(child, prefix)
      const path = prefix + name
      if (!isRulePath(path)) return []
      if (child.type === 'object') return scalarFields(child, path + '.')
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
