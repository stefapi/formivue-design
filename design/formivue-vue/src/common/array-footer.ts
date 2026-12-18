import type { TreeNode } from '@formivue-design/core'
import type { ISchema } from '@formivue/json-schema'
import {
  arrayFooter,
  footerSources,
} from '@formivue-design/formivue-runtime/bindings'
import { arrayMessage } from './runtime'

// Adapt the canvas template without following nested array templates.
function template(node: TreeNode): ISchema {
  const properties = Object.fromEntries(
    node.children.map((child) => [
      child.props.name || child.id,
      {
        ...child.props,
        'x-designable-id': child.id,
        ...(child.props.type === 'array' ? {} : template(child)),
      },
    ]),
  )
  return { properties }
}

export function previewFooter(
  items: TreeNode | undefined,
  attrs: Record<string, unknown>,
) {
  if (!items) return []
  return arrayFooter(
    template(items),
    Array.isArray(attrs.value) ? attrs.value : [],
    attrs.footerGroupBy,
    arrayMessage,
    attrs.footerFilter,
    attrs.footerTotalSource,
    attrs.footerDistributeRounding,
    attrs.footerRoundingDistribution,
    attrs.footerShowAdjustment,
  )
}

export function footerFieldOptions(node?: TreeNode) {
  const items = node?.children.find((child) => child.props.type === 'object')
  return items
    ? footerSources(template(items)).map((source) => ({
        value: source.id!,
        path: source.path.join('.'),
        type: source.type,
        label: source.label,
      }))
    : []
}
