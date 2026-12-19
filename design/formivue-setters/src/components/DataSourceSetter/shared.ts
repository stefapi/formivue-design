import { uid, clone } from '@formivue/shared'
import { IDataSourceItem, INodeItem } from './types'

export interface INode {
  key?: string
  map?: any
  children?: INode[]
}

export const traverseTree = <T extends INode>(
  data: T[],
  callback: (dataItem: T, i: number, data: T[]) => any,
) => {
  for (let i = 0; i < data.length; i++) {
    callback(data[i], i, data)
    if (data[i]?.children) {
      traverseTree(data[i]?.children, callback)
    }
  }
}

export const findTreeNode = (
  nodes: INodeItem[],
  key: string,
): INodeItem | undefined => {
  for (const node of nodes) {
    if (node.key === key) return node
    const child = node.children && findTreeNode(node.children, key)
    if (child) return child
  }
}

export function transformValueToData(value: IDataSourceItem[]): INodeItem[] {
  function convert(item: IDataSourceItem): INodeItem {
    const key = uid()
    return {
      key,
      duplicateKey: key,
      map: Object.entries(item)
        .filter(([name]) => name !== 'children' && name !== 'x-i18n')
        .map(([label, value]) => ({ label, value })),
      translations: item['x-i18n'],
      children: (item.children ?? []).map(convert),
    }
  }
  return (clone(value) as IDataSourceItem[]).map(convert)
}

export function transformDataToValue(nodes: INodeItem[]): IDataSourceItem[] {
  function convert(node: INodeItem): IDataSourceItem {
    return {
      ...Object.fromEntries(
        (node.map ?? [])
          .filter((pair) => pair.label && pair.label !== 'x-i18n')
          .map((pair) => [pair.label, pair.value]),
      ),
      ...(node.translations !== undefined && { 'x-i18n': node.translations }),
      children: (node.children ?? []).map(convert),
    }
  }
  return clone(nodes.map(convert))
}

export function setOptionTranslations(
  nodes: INodeItem[],
  items: IDataSourceItem[],
) {
  nodes.forEach((node, i) => {
    const item = items[i]
    node.translations = item['x-i18n']
    if (node.children?.length)
      setOptionTranslations(node.children, item.children)
  })
}
