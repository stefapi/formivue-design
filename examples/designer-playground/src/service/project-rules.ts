import { message } from '../../../shared/language'
import type { RuleScenario } from '@formivue/rules-inspector'
import { computed, shallowRef } from 'vue'
import { reaction } from '@formivue/reactive'
import {
  isRulePath,
  mapRulePaths,
  remapRulePath,
  upgradeLegacySubtotalValues,
  validateRuleDocument,
  type RuleDocument,
} from '@formivue/rules'
import type { TreeNode } from '@formivue-design/core'
import type { DocumentProject } from '@formivue-design/data-model'
import {
  visitUiNodes,
  type UiDocument,
} from '@formivue-design/formivue-transformer'

// Each project stores canvas paths. The selected draft and the applied preview
// can refer to different versions of the same fields at the same time.
type Bindings = [id: string, path: string][]
export function validateRuleBindings(
  value: unknown,
): asserts value is Bindings {
  if (!Array.isArray(value))
    throw new Error(
      message([
        'Invalid rule bindings',
        'Tableau de liaisons attendu',
        'Se requiere una lista de enlaces',
      ]),
    )
  const ids = new Set<string>()
  const paths = new Set<string>()
  for (const entry of value) {
    if (
      !Array.isArray(entry) ||
      entry.length !== 2 ||
      typeof entry[0] !== 'string' ||
      !entry[0] ||
      !isRulePath(entry[1]) ||
      ids.has(entry[0]) ||
      paths.has(entry[1])
    )
      throw new Error(
        message([
          'Invalid rule binding',
          'Chaque paire doit contenir un identifiant et un chemin valides et uniques',
          'Cada par debe contener un ID y una ruta válidos y únicos',
        ]),
      )
    ids.add(entry[0])
    paths.add(entry[1])
  }
}

function canvasPaths(tree: TreeNode) {
  const paths = new Map<string, string>()
  function visit(parent: TreeNode, prefix: string) {
    for (const node of parent.children) {
      if (node.componentName !== 'Field') continue
      if (node.props.type === 'void') {
        visit(node, prefix)
        continue
      }
      const path = prefix + (node.props.name || node.id)
      if (!isRulePath(path)) continue
      paths.set(node.id, path)
      if (node.props.type === 'array') {
        // The first child is the item template. Remaining children are controls.
        const item = node.children[0]
        if (item) visit(item, path + '.*.')
      } else visit(node, path + '.')
    }
  }
  visit(tree, '')
  return paths
}

function documentPaths(ui: UiDocument) {
  const paths = new Map<string, string>()
  visitUiNodes(ui, (node, _, parts) => {
    if (node.kind === 'void' || !node.bind) return
    const path = parts.map((part) => part ?? '*').join('.')
    if (isRulePath(path)) paths.set(node.id, path)
  })
  return paths
}

function projection(source: Map<string, string>, target: Map<string, string>) {
  const paths = new Map<string, string>()
  for (const [id, path] of source) {
    // Include unchanged children: they may have moved out of a renamed parent.
    const next = target.get(id)
    if (next) paths.set(path, next)
  }
  return (path: string) => remapRulePath(path, paths)
}

export function createProjectRules(
  model: DocumentProject,
  activeUi: { readonly value?: UiDocument } = model.appliedUi,
) {
  const canvas = shallowRef(new Map<string, string>())
  // Project storage and archives share the same extensions. Only the
  // designer knows whether these rules came from a pre-split project.
  const rules = computed(() => {
    const extensions = model.extensions.value
    const doc = extensions?.rules as RuleDocument | undefined
    return doc && extensions?.ruleSubtotalValues === undefined
      ? upgradeLegacySubtotalValues(doc)
      : doc
  })
  const selected = computed(() => {
    if (model.selected.value && model.files.value) {
      try {
        return documentPaths(JSON.parse(model.files.value.ui))
      } catch {
        /* A draft can contain incomplete JSON. Keep the canvas editable. */
      }
    }
    return canvas.value
  })
  const editorPath = computed(() => projection(canvas.value, selected.value))
  const canvasPath = computed(() => projection(selected.value, canvas.value))
  const editorRules = computed(
    () => rules.value && mapRulePaths(rules.value, editorPath.value),
  )
  const previewPath = computed(() => {
    const ui = activeUi.value
    return ui
      ? projection(canvas.value, documentPaths(ui))
      : (path: string) => path
  })
  const previewRules = computed(
    () => rules.value && mapRulePaths(rules.value, previewPath.value),
  )

  function persist(
    doc: RuleDocument,
    previous: Bindings = [],
    scenarios?: RuleScenario[],
  ) {
    // Keep only referenced fields. A temporarily detached node retains its
    // identity until it is reinserted (drag/drop or history navigation).
    const byPath = new Map(
      [...previous, ...canvas.value].map(([id, path]) => [path, id]),
    )
    const bound = new Map<string, string>()
    mapRulePaths(doc, (path) => {
      let prefix = path
      while (prefix) {
        const id = byPath.get(prefix)
        if (id) {
          bound.set(id, prefix)
          break
        }
        const dot = prefix.lastIndexOf('.')
        if (dot < 0) break
        prefix = prefix.slice(0, dot)
      }
      return path
    })
    if (
      scenarios === undefined &&
      doc === model.extensions.value?.rules &&
      previous.length === bound.size &&
      previous.every(([id, path]) => bound.get(id) === path)
    )
      return
    model.setExtensions({
      ...(scenarios
        ? { ruleScenarios: scenarios.length ? scenarios : undefined }
        : {}),
      rules: doc.rules.length ? doc : undefined,
      ruleSubtotalValues: doc.rules.length ? 2 : undefined,
      ruleBindings: bound.size ? [...bound] : undefined,
    })
  }
  function sync(next: Map<string, string>) {
    // A name can be temporarily duplicated while it is being typed.
    if (new Set(next.values()).size !== next.size) return
    canvas.value = next
    const doc = rules.value
    if (!doc) return
    const previous = model.extensions.value.ruleBindings as Bindings | undefined
    const mapped = mapRulePaths(doc, projection(new Map(previous), next))
    persist(mapped, previous)
  }
  // The ID identifies the original rule reference, not the new target.
  // Resolve the full set in one pass so swapping two paths never merges them.
  function applyBindings(value: unknown, tree: TreeNode) {
    validateRuleBindings(value)
    const previous = model.extensions.value?.ruleBindings as
      Bindings | undefined
    const doc = rules.value
    if (!doc || !previous || previous.length !== value.length)
      throw new Error(
        message([
          'Keep one entry per bound field',
          'Gardez une entrée par champ lié',
          'Conserve una entrada por campo vinculado',
        ]),
      )
    const targets = new Map(value)
    const live = canvasPaths(tree)
    const paths = new Set(live.values())
    if (paths.size !== live.size)
      throw new Error(
        message([
          'Ambiguous canvas paths',
          'Plusieurs champs ont le même chemin sur le canevas',
          'Varios campos tienen la misma ruta en el lienzo',
        ]),
      )
    for (const [id] of previous) {
      const path = targets.get(id)
      if (!path)
        throw new Error(
          message([
            'Missing binding: ',
            'Liaison manquante pour ',
            'Falta el enlace de ',
          ]) + id,
        )
      if (!paths.has(path))
        throw new Error(
          message([
            'Unknown field: ',
            'Champ inconnu sur le canevas · ',
            'Campo desconocido en el lienzo · ',
          ]) + path,
        )
    }
    const next = mapRulePaths(doc, projection(new Map(previous), targets))
    validateRuleDocument(next)
    persist(next)
  }
  let dispose: (() => void) | undefined
  return {
    applyBindings,
    availablePaths: computed(() => Array.from(canvas.value.values())),
    fieldPath: (id: string) => canvas.value.get(id),
    canvasRules: rules,
    editorPath,
    editorRules,
    previewRules,
    previewPath,
    toCanvas: (doc: RuleDocument) => mapRulePaths(doc, canvasPath.value),
    // Project JSON uses canvas paths, even when the editor displays a variant.
    applyCanvas(doc: RuleDocument) {
      persist(doc)
    },
    apply(doc: RuleDocument, scenarios?: RuleScenario[]) {
      persist(mapRulePaths(doc, canvasPath.value), [], scenarios)
    },
    connect(tree: TreeNode) {
      dispose?.()
      dispose = reaction(() => canvasPaths(tree), sync, {
        fireImmediately: true,
      })
    },
    disconnect() {
      dispose?.()
      dispose = undefined
    },
  }
}
