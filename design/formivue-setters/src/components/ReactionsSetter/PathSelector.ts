import { defineComponent, h, type PropType } from 'vue'
import { observer } from '@formivue/reactive-vue'
import { GlobalRegistry, type TreeNode } from '@formivue-design/core'
import { useSelection, useTree } from '@formivue-design/vue'
import { useField } from '@formivue/vue'
import {
  VariablePicker,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import { FieldStateValueTypes } from './fieldTypes'

export interface IPathSelectorProps {
  value?: string
  onChange?: (value: string, node: TreeNode) => void
  className?: string
  placeholder?: string
}

interface IPathNodeItem {
  label: string
  value: string
  node: TreeNode
  children: IPathNodeItem[]
}

export const transformDataSource = (node: TreeNode): IPathNodeItem[] => {
  if (!node) return []
  const currentNode = node
  const hasNoVoidChildren = (node: TreeNode): boolean => {
    return node.children?.some((node) => {
      if (node.props.type !== 'void' && node !== currentNode) return true
      return hasNoVoidChildren(node)
    })
  }
  const findRoot = (node: TreeNode): TreeNode => {
    if (!node?.parent) return node
    if (node?.parent?.componentName !== node.componentName) return node.parent
    return findRoot(node.parent)
  }
  const findArrayParent = (node: TreeNode): TreeNode | undefined => {
    if (!node?.parent) return
    if (node.parent.props.type === 'array') return node.parent
    if (node.parent === root) return
    return findArrayParent(node.parent)
  }
  // A relative query starts from the field address, including layout nodes.
  // Stop at the common ancestor to keep the runtime row index intact.
  const transformRelativePath = (target: TreeNode) => {
    const suffix: string[] = []
    let cursor = target
    while (cursor !== currentNode && !cursor.contains(currentNode)) {
      suffix.unshift(cursor.props.name || cursor.id)
      cursor = cursor.parent
    }
    return '.'.repeat(currentNode.depth - cursor.depth) + suffix.join('.')
  }
  const transformChildren = (
    children: TreeNode[],
    path: string[] = [],
  ): IPathNodeItem[] => {
    return children.reduce<IPathNodeItem[]>((buf, node) => {
      if (node === currentNode) return buf
      if (node.props.type === 'array' && !node.contains(currentNode)) return buf
      if (node.props.type === 'void' && !hasNoVoidChildren(node)) return buf
      const currentPath = path.concat(node.props.name || node.id)
      const arrayNode = findArrayParent(node)
      const label =
        node.props.title ||
        (node.props['x-component-props'] as any)?.title ||
        node.props.name ||
        node.designerProps.title
      const value = arrayNode
        ? transformRelativePath(node)
        : currentPath.join('.')
      return buf.concat({
        label: String(label ?? node.id),
        value,
        node,
        children: transformChildren(node.children, currentPath),
      })
    }, [])
  }
  const root = findRoot(node)
  if (root) {
    return transformChildren(root.children)
  }
  return []
}

export const PathSelector = observer(
  defineComponent({
    name: 'DReactionsPathSelector',
    inheritAttrs: false,
    props: {
      value: { type: String, default: undefined },
      onChange: {
        type: null as unknown as PropType<
          (value: string, node: TreeNode) => void
        >,
        default: undefined,
      },
      className: { type: String, default: undefined },
      placeholder: { type: String, default: undefined },
    },
    setup(props, { attrs }) {
      const tree = useTree()
      const selection = useSelection()
      const field = useField()
      return () => {
        const current = tree?.findById?.(selection?.selected?.[0] || '')
        const property = field.value?.query('.property').get('value') || 'value'
        const alias = field.value?.query('.name').get('value')
        const reference = (path: string): VariableSource => ({
          path,
          scope: path.startsWith('.') ? 'row' : 'field',
        })
        const sources: VariableSource[] = []
        const nodes = new Map<string, TreeNode>()
        function visit(items: IPathNodeItem[], prefix: string[]) {
          for (const { node, value, label, children } of items) {
            const names = [...prefix, label]
            if (node.props.type !== 'void') {
              nodes.set(value, node)
              sources.push({
                ...reference(value),
                label: names.join(' / '),
                property,
                alias: alias || node.props.name,
                type:
                  property === 'inputValues'
                    ? 'any[]'
                    : FieldStateValueTypes[property] ||
                      node.props.type ||
                      'unknown',
              })
            }
            visit(children, names)
          }
        }
        visit(transformDataSource(current), [])
        return h(VariablePicker, {
          ...attrs,
          class: props.className,
          locale: GlobalRegistry.getDesignerLanguage(),
          sources,
          label: props.placeholder,
          current: props.value ? reference(props.value) : undefined,
          onSelect: (source: VariableSource) => {
            const node = nodes.get(source.path)
            if (node) props.onChange?.(source.path, node)
          },
        })
      }
    },
  }) as any,
)
