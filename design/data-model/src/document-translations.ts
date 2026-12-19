import type { TreeNode } from '@formivue-design/core'
import {
  compileFormDocuments,
  exportFormDocumentVariant,
  materializeFormDocumentVariant,
  replaceCanvasUiTranslations,
  splitCanvasTranslations,
  type CompileFormDocumentOptions,
  type FormDocumentProject,
  type FormDocuments,
  type UiDocumentNode,
} from '@formivue-design/formivue-transformer'
import {
  copyJson,
  dataSchemaLocations,
  DocumentValidationError,
  isJsonObject,
  valueAt,
} from '@formivue/json-schema'
import { isEqual } from '@formivue/shared'

export function translationConflict() {
  return new DocumentValidationError([
    {
      code: 'translation_conflict',
      path: '/ui',
      message:
        'Resolve pending drafts or synchronize the canvas before changing translations.',
    },
  ])
}

export function activeDocuments(
  project: FormDocumentProject,
  name: string,
  options: CompileFormDocumentOptions,
) {
  return name
    ? materializeFormDocumentVariant(project, name, options)
    : project.base
}

function index(ui: FormDocuments['ui']) {
  const nodes = new Map<string, UiDocumentNode>()
  function visit(node: UiDocumentNode) {
    nodes.set(node.id, node)
    node.children?.forEach(visit)
    if (node.item) visit(node.item)
  }
  ui.nodes.forEach(visit)
  return nodes
}

function assign(owner: object, key: string, value: unknown) {
  if (value === undefined) Reflect.deleteProperty(owner, key)
  else Object.assign(owner, { [key]: copyJson(value, true) })
}

// Only annotation owners are transparent. Business values, defaults and
// component payloads may legitimately contain a property named x-i18n.
function structure(documents: FormDocuments) {
  const copy = copyJson(documents, true) as unknown as FormDocuments
  delete copy.ui.i18n
  for (const path of dataSchemaLocations(copy.dataSchema)) {
    const schema = valueAt(copy.dataSchema, path)
    if (isJsonObject(schema)) delete schema['x-i18n']
  }
  for (const node of index(copy.ui).values()) {
    delete node['x-i18n']
    for (const list of [node.options, node.props?.options, node.props?.columns])
      stripList(list)
  }
  return copy
}
function stripList(items: unknown) {
  if (Array.isArray(items))
    for (const item of items)
      if (isJsonObject(item)) {
        delete item['x-i18n']
        stripList(item.children)
      }
}
export function translationsOnly(before: FormDocuments, after: FormDocuments) {
  return !isEqual(before, after) && isEqual(structure(before), structure(after))
}

const lists = ['enum', 'options', 'columns'] as const
type List = (typeof lists)[number]
function list(node: UiDocumentNode, key: List) {
  return key === 'enum' ? node.options : node.props?.[key]
}
export type TranslationPatch = Record<string, unknown>
export function editTranslations(
  before: FormDocuments,
  node: TreeNode,
  patch: TranslationPatch,
) {
  const ui = copyJson(before.ui, true) as unknown as FormDocuments['ui']
  if (node.isRoot) assign(ui, 'i18n', patch.i18n)
  else {
    const target = index(ui).get(node.id)
    if (!target) throw translationConflict()
    if ('x-i18n' in patch) {
      const { ui: updated } = splitCanvasTranslations(patch['x-i18n'])
      assign(
        target,
        'x-i18n',
        Object.keys(updated).length ? updated : undefined,
      )
    }
    function translateList(key: List, value: unknown) {
      const current =
        key === 'enum'
          ? node.props.enum
          : node.props['x-component-props']?.[key]
      const source = copyJson(current, true)
      const updated = copyJson(value, true)
      stripList(source)
      stripList(updated)
      if (!isEqual(source, updated)) throw translationConflict()
      copyList(value, list(target, key))
    }
    if ('enum' in patch) translateList('enum', patch.enum)
    const props = patch['x-component-props']
    if (isJsonObject(props))
      for (const key of ['options', 'columns'])
        if (
          key in props &&
          !isEqual(props[key], node.props['x-component-props']?.[key])
        )
          translateList(key as List, props[key])
  }
  return { ...before, ui }
}

// Variant bindings can differ from the base. Transfer annotations alone,
// after confirming that the documents have the same topology.
function copyList(source: unknown, target: unknown) {
  if (
    !Array.isArray(source) ||
    !Array.isArray(target) ||
    source.length !== target.length
  )
    throw translationConflict()
  source.forEach((item, i) => {
    const dest = target[i]
    if (!isJsonObject(item)) return
    if (!isJsonObject(dest)) throw translationConflict()
    assign(dest, 'x-i18n', item['x-i18n'])
    if (Array.isArray(item.children)) copyList(item.children, dest.children)
  })
}

export function prepareTranslations(
  tree: TreeNode,
  project: FormDocumentProject,
  name: string,
  before: FormDocuments,
  after: FormDocuments,
  options: CompileFormDocumentOptions,
) {
  const ui = copyJson(project.base.ui, true) as unknown as FormDocuments['ui']
  const base = index(ui)
  const original = index(project.base.ui)
  const previous = index(before.ui)
  const nodes = new Map<string, TreeNode>()
  tree.eachChildren((child) => {
    nodes.set(child.id, child)
  })
  const patches = new Map<TreeNode, TranslationPatch>()
  if (!isEqual(before.ui.i18n, after.ui.i18n)) {
    assign(ui, 'i18n', after.ui.i18n)
    patches.set(tree, { i18n: after.ui.i18n && copyJson(after.ui.i18n) })
  }
  if (
    !name &&
    !isEqual(before.dataSchema['x-i18n'], after.dataSchema['x-i18n'])
  )
    patches.set(tree, {
      ...patches.get(tree),
      'x-i18n':
        after.dataSchema['x-i18n'] && copyJson(after.dataSchema['x-i18n']),
    })
  const modelChanged = !name && !isEqual(before.dataSchema, after.dataSchema)
  const paths = new Map(
    modelChanged
      ? compileFormDocuments(after, options)
          .dependencies.filter((dep) => dep.property === 'bind')
          .map((dep) => [
            dep.componentId,
            dep.path.flatMap((key) =>
              key === null ? ['items'] : ['properties', key],
            ),
          ])
      : [],
  )
  const modelTexts = (documents: FormDocuments, path: string[]) =>
    valueAt(documents.dataSchema, [...path, 'x-i18n'])
  for (const node of index(after.ui).values()) {
    const old = previous.get(node.id)
    const target = base.get(node.id)
    const canvas = nodes.get(node.id)
    const patch: TranslationPatch = {}
    const path = paths.get(node.id)
    const model = path && modelTexts(after, path)
    const changed = path && !isEqual(modelTexts(before, path), model)
    const translated = !isEqual(old['x-i18n'], node['x-i18n'])
    if (translated && !canvas) throw translationConflict()
    if (translated) assign(target, 'x-i18n', node['x-i18n'])
    if (canvas && (translated || changed)) {
      const current = splitCanvasTranslations(canvas.props['x-i18n'])
      const annotation = replaceCanvasUiTranslations(
        changed ? model : current.model,
        translated ? node['x-i18n'] : current.ui,
      )
      patch['x-i18n'] = annotation && copyJson(annotation)
    }
    for (const key of lists) {
      const prior = list(old, key),
        next = list(node, key)
      if (isEqual(prior, next)) continue
      copyList(next, list(target, key))
      if (!canvas) throw translationConflict()
      const current =
        key === 'enum'
          ? canvas.props.enum
          : canvas.props['x-component-props']?.[key]
      if (!isEqual(current, list(original.get(node.id), key)))
        throw translationConflict()
      const projected = copyJson(list(target, key))
      if (key === 'enum') patch.enum = projected
      else
        patch['x-component-props'] = {
          ...canvas.props['x-component-props'],
          ...(patch['x-component-props'] as object),
          [key]: projected,
        }
    }
    if (canvas && Object.keys(patch).length) patches.set(canvas, patch)
  }
  const next: FormDocumentProject = {
    ...project,
    base: {
      ...project.base,
      ui,
      dataSchema: name ? project.base.dataSchema : after.dataSchema,
    },
    variants: project.variants.map((v) =>
      v.name === name ? { ...v, dataSchema: after.dataSchema } : v,
    ),
  }
  compileFormDocuments(next.base, options)
  for (const variant of next.variants)
    exportFormDocumentVariant(next, variant.name, options)
  if (!isEqual(activeDocuments(next, name, options), after))
    throw translationConflict()
  return { next, patches }
}
