import { computed, shallowRef } from 'vue'
import { isEqual } from '@formivue/shared'
import type { ITreeNode, TreeNode } from '@formivue-design/core'
import {
  assertSafeDocumentUi,
  compileFormDocuments,
  createFormDocumentProject,
  createTranslationReport,
  createFormDocumentVariant,
  chooseCanvasAction,
  materializedCanvasPath,
  materializeFormDocumentVariant,
  moveFormDocumentProperty,
  parseFormDocuments,
  prepareFormDocumentReconciliation,
  renameFormDocumentProperty,
  stringifyFormDocuments,
  transformToFormDocuments,
  type CompileFormDocumentOptions,
  type CanvasReconciliationChoice,
  type CanvasBindingChange,
  type DocumentDataPath,
  type DocumentPropertyMove,
  type DocumentPropertyRename,
  type FormDocumentJson,
  type FormDocumentProject,
  type FormDocumentVariant,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import {
  DocumentValidationError,
  type DocumentIssue,
} from '@formivue/json-schema'

import {
  parseDocumentProject,
  readProjectExtensions,
  type ProjectExtensionValidators,
  stringifyDocumentProject,
  validateDocumentProjectArchive,
  type DocumentProjectArchive,
  type ProjectDraft as Draft,
  type PendingReconciliation,
  type ReconciliationChoices,
  type SavedDocumentProject as SavedProject,
} from './document-project-archive'
import { useDocumentDraftValidation } from './document-draft-validation'
import {
  activeDocuments,
  editTranslations,
  prepareTranslations,
  translationConflict,
  translationsOnly,
  type TranslationPatch,
} from './document-translations'
import { prepareTranslationBatch } from './translation-batch'
import type { TranslationRow } from './translation-csv'
import { rebaseDraft } from './document-draft-migration'

type ReviewedChange = {
  impact:
    | ReturnType<typeof renameFormDocumentProperty>['impact']
    | ReturnType<typeof moveFormDocumentProperty>['impact']
  confirm(): boolean
}

type Reconciliation = {
  changes: readonly CanvasBindingChange[]
  variants: readonly {
    name: string
    fields: readonly {
      componentId: string
      path: DocumentDataPath
      draftPath?: DocumentDataPath
    }[]
  }[]
  readonly choices: ReconciliationChoices
  readonly stale: boolean
  selectChoice(
    name: string,
    id: string,
    choice: CanvasReconciliationChoice,
  ): void
  check(choices: ReconciliationChoices): {
    diagnostics: readonly {
      variant: string
      issues: readonly DocumentIssue[]
    }[]
    confirm(): boolean
  }
}

const emptyProject = (): SavedProject => ({
  version: 1,
  selected: '',
  drafts: {},
})

export interface DocumentProjectPersistence {
  read(): string | null
  write(state: string): void
}

export interface DocumentProjectOptions {
  extensionValidators?: ProjectExtensionValidators
  documentOptions?: CompileFormDocumentOptions
  applyPreview: (documents: FormDocuments) => readonly string[] | void
  /** Keep canvas translation edits and history navigation from selecting a JSON preview. */
  explicitPreviewOnly?: boolean
  /** Carry inactive variant data drafts across translation-only changes. */
  preserveVariantDataDrafts?: boolean
  applyTranslationPreview?: DocumentProjectOptions['applyPreview']
  clearTranslationPreview?: () => void
  translationReactionWrites?: (node: TreeNode) => ReadonlySet<string>
  persistence?: DocumentProjectPersistence
}

export function useDocumentProject({
  documentOptions: options = {},
  extensionValidators,
  applyPreview,
  explicitPreviewOnly = false,
  preserveVariantDataDrafts = false,
  applyTranslationPreview = applyPreview,
  clearTranslationPreview,
  translationReactionWrites,
  persistence,
}: DocumentProjectOptions) {
  const storageError = shallowRef(false)
  const translationError = shallowRef(false)
  const translationRevision = shallowRef(0)
  function restore(): SavedProject {
    try {
      const saved = JSON.parse(persistence?.read() ?? 'null')
      if (
        saved?.version === 1 &&
        typeof saved.selected === 'string' &&
        saved.drafts &&
        typeof saved.drafts === 'object'
      ) {
        try {
          if (saved.extensions !== undefined)
            saved.extensions = readProjectExtensions(
              saved.extensions,
              extensionValidators,
              () => {
                storageError.value = true
              },
            )
        } catch {
          // A corrupt extension must not discard the user's drafts.
          delete saved.extensions
          storageError.value = true
        }
        return saved
      }
    } catch {
      storageError.value = true
    }
    return emptyProject()
  }
  const state = shallowRef(restore())
  const reconciliation = shallowRef<Reconciliation>()
  const update = (next: SavedProject) => {
    const previous = state.value
    if (
      next.pendingReconciliation &&
      next.pendingReconciliation === previous.pendingReconciliation &&
      (next.project !== previous.project || next.drafts !== previous.drafts)
    )
      next = {
        ...next,
        pendingReconciliation: { ...next.pendingReconciliation, stale: true },
      }
    translationError.value = false
    state.value = next
    try {
      persistence?.write(JSON.stringify(next))
      storageError.value = false
    } catch {
      storageError.value = true
    }
  }
  const project = computed(() => state.value.project)
  const selected = computed(() => state.value.selected)
  const current = computed<Draft | undefined>(() => {
    const saved = state.value
    const draft = Object.prototype.hasOwnProperty.call(
      saved.drafts,
      saved.selected,
    )
      ? saved.drafts[saved.selected]
      : undefined
    if (draft || !saved.project) return draft
    const variant = saved.project.variants.find(
      ({ name }) => name === saved.selected,
    )
    return {
      files: stringifyFormDocuments(
        variant
          ? materializeFormDocumentVariant(saved.project, variant.name, options)
          : saved.project.base,
      ),
      renames: variant?.renames ?? [],
      uiOverrides: variant?.uiOverrides,
    }
  })
  const files = computed(() => current.value?.files)

  // Resolve the actual binding, including relative array paths and variant renames.
  const translations = useDocumentDraftValidation(
    files,
    () => options,
    () => undefined,
    () => selected.value,
  )
  function translationModel(componentId: string, tree?: TreeNode) {
    // When no project exists yet, inspect the canvas without generating a project.
    const canvas =
      !files.value && tree
        ? transformToFormDocuments(tree, undefined, options)
        : undefined
    const compiled = canvas
      ? compileFormDocuments(canvas, options)
      : translations.compiled.value.value
    const binding = compiled?.dependencies.find(
      (dep) => dep.componentId === componentId && dep.property === 'bind',
    )
    const rows = compiled?.rowBindings.get(componentId)
    if (binding || rows)
      return {
        root: canvas?.dataSchema ?? translations.schema.value.value,
        binding: binding?.path,
        rows,
        resources: options.schemaValidation?.resources,
      }
  }

  function storeDraft(draft: Draft) {
    const saved = state.value
    update({ ...saved, drafts: { ...saved.drafts, [saved.selected]: draft } })
  }

  function edit(next: FormDocumentJson) {
    storeDraft({
      files: next,
      renames: current.value?.renames ?? [],
      uiOverrides: current.value?.uiOverrides,
    })
  }

  function cancelReconciliation() {
    reconciliation.value = undefined
    if (state.value.pendingReconciliation)
      update({ ...state.value, pendingReconciliation: undefined })
  }

  function canvasMatches(tree: TreeNode, proposed: FormDocuments) {
    try {
      return isEqual(
        transformToFormDocuments(tree, undefined, options),
        proposed,
      )
    } catch {
      return false
    }
  }

  function generate(tree: TreeNode) {
    cancelReconciliation()
    const documents = transformToFormDocuments(tree, undefined, options)
    const saved = state.value
    if (!saved.project) {
      update({
        ...saved,
        project: createFormDocumentProject(documents, options),
      })
      return
    }
    const review = createReview(tree, documents)
    reconciliation.value = review
    if (
      (!review.changes.length ||
        (!Object.keys(saved.drafts).length && !review.variants.length)) &&
      review.check(review.choices).confirm()
    )
      return
    update({
      ...state.value,
      pendingReconciliation: { proposed: documents, choices: review.choices },
    })
  }

  function restoreReconciliation(tree: TreeNode) {
    const pending = state.value.pendingReconciliation
    if (!pending) return
    const review = createReview(tree, pending.proposed, pending)
    update({
      ...state.value,
      pendingReconciliation: {
        ...pending,
        choices: review.choices,
        stale: pending.stale || !canvasMatches(tree, pending.proposed),
      },
    })
    reconciliation.value = review
  }

  function createReview(
    tree: TreeNode,
    proposed: FormDocuments,
    remembered?: PendingReconciliation,
  ): Reconciliation {
    const saved = state.value
    const prepared = prepareFormDocumentReconciliation(
      saved.project,
      proposed,
      options,
    )
    const variants = saved.project.variants.map((variant) => ({
      name: variant.name,
      fields: prepared.changes
        .filter(
          (change) =>
            change.kind !== 'rename' ||
            !variant.uiOverrides?.some(({ id }) => id === change.componentId),
        )
        .map((change) => ({
          componentId: change.componentId,
          path: materializedCanvasPath(change, variant.renames),
          draftPath: Object.prototype.hasOwnProperty.call(
            saved.drafts,
            variant.name,
          )
            ? materializedCanvasPath(change, saved.drafts[variant.name].renames)
            : undefined,
        })),
    }))
    const defaultChoices = Object.fromEntries(
      variants.map(({ name, fields }) => [
        name,
        Object.fromEntries(
          fields.map(({ path, draftPath, componentId }) => [
            componentId,
            chooseCanvasAction(
              prepared.changes.find(
                (change) => change.componentId === componentId,
              ),
              draftPath ?? path,
              remembered?.choices[name],
            ),
          ]),
        ),
      ]),
    )
    const pending = () => {
      const value = state.value.pendingReconciliation
      return value?.proposed === proposed ? value : undefined
    }
    const review: Reconciliation = {
      changes: prepared.changes,
      variants,
      get choices() {
        return reconciliation.value === review
          ? (pending()?.choices ?? defaultChoices)
          : defaultChoices
      },
      get stale() {
        return !!pending()?.stale
      },
      selectChoice(name, id, choice) {
        const open = pending()
        const change = prepared.changes.find(
          (change) => change.componentId === id,
        )
        const field = variants
          .find((variant) => variant.name === name)
          ?.fields.find((field) => field.componentId === id)
        if (!open || reconciliation.value !== review || !field || !change)
          return
        const selected = chooseCanvasAction(
          change,
          field.draftPath ?? field.path,
          { [id]: choice },
        )
        update({
          ...state.value,
          pendingReconciliation: {
            ...open,
            choices: {
              ...open.choices,
              [name]: { ...open.choices[name], [id]: selected },
            },
          },
        })
      },
      check(choices) {
        const result = prepared.resolve(choices)
        const diagnostics = [...result.diagnostics]
        let drafts = saved.drafts
        if (!diagnostics.length) {
          drafts = Object.fromEntries(
            Object.entries(saved.drafts).map(([name, draft]) => {
              try {
                return [
                  name,
                  rebaseDraft(
                    saved.project,
                    result.project,
                    prepared,
                    choices,
                    name,
                    draft,
                    options,
                  ),
                ]
              } catch (cause) {
                if (!(cause instanceof DocumentValidationError)) throw cause
                diagnostics.push({ variant: name, issues: cause.issues })
                return [name, draft]
              }
            }),
          )
        }
        return {
          diagnostics,
          confirm() {
            if (
              diagnostics.length ||
              reconciliation.value !== review ||
              review.stale ||
              state.value.project !== saved.project ||
              state.value.drafts !== saved.drafts
            )
              return false
            if (!canvasMatches(tree, proposed)) {
              const open = pending()
              if (open)
                update({
                  ...state.value,
                  pendingReconciliation: { ...open, stale: true },
                })
              return false
            }
            update({
              ...state.value,
              project: result.project,
              drafts,
              pendingReconciliation: undefined,
            })
            reconciliation.value = undefined
            return true
          },
        }
      },
    }
    return review
  }

  function choose(name: string) {
    update({ ...state.value, selected: name })
  }

  function addVariant(name: string, duplicate: boolean) {
    const saved = state.value
    if (!saved.project) return
    const source = duplicate && saved.selected ? saved.selected : undefined
    const next = createFormDocumentVariant(saved.project, name, source)
    const variant = next.variants[next.variants.length - 1]
    update({ ...saved, project: next, selected: variant.name })
  }

  function reviewChange(
    change: DocumentPropertyRename | DocumentPropertyMove,
  ): ReviewedChange | undefined {
    const saved = state.value
    const draft = current.value
    if (!saved.project || !saved.selected || !draft) return
    const { dataSchema, data } = parseFormDocuments(draft.files, options)
    const candidate = {
      ...saved.project,
      variants: saved.project.variants.map((variant) =>
        variant.name === saved.selected
          ? {
              ...variant,
              dataSchema,
              data,
              renames: draft.renames,
              uiOverrides: draft.uiOverrides,
            }
          : variant,
      ),
    }
    const { project, impact } =
      'to' in change
        ? moveFormDocumentProperty(candidate, saved.selected, change, options)
        : renameFormDocumentProperty(candidate, saved.selected, change, options)
    const next = project.variants.find(({ name }) => name === saved.selected)
    const renamed = materializeFormDocumentVariant(
      project,
      saved.selected,
      options,
    )
    return {
      impact,
      confirm() {
        if (current.value !== draft) return false
        storeDraft({
          files: stringifyFormDocuments(renamed),
          renames: next.renames,
          uiOverrides: next.uiOverrides,
        })
        return true
      },
    }
  }

  type Version = Pick<SavedProject, 'project' | 'selected' | 'applied'>
  const version = ({ project, selected, applied }: SavedProject): Version => ({
    project,
    selected,
    applied,
  })
  const steps = new WeakMap<object, { before: Version; after: Version }>()
  let canvas: TreeNode
  // Only rebase untouched generated definitions. Never rewrite a user's
  // schema, UI, binding changes or data text (even its formatting).
  const dataOnlyVariants = computed(() => {
    const saved = state.value
    const safe = new Set<string>()
    if (!preserveVariantDataDrafts || !saved.project) return safe
    for (const [name, draft] of Object.entries(saved.drafts)) {
      if (!name || name === saved.selected) continue
      try {
        const variant = saved.project.variants.find((v) => v.name === name)
        if (
          !variant ||
          !isEqual(variant.renames, draft.renames) ||
          !isEqual(variant.uiOverrides, draft.uiOverrides)
        )
          continue
        const original = stringifyFormDocuments(
          activeDocuments(saved.project, name, options),
        )
        if (
          draft.files.ui === original.ui &&
          draft.files.dataSchema === original.dataSchema
        )
          safe.add(name)
      } catch {
        // Unresolvable variants still block translation.
      }
    }
    return safe
  })
  function translatedDrafts(project: FormDocumentProject) {
    return Object.fromEntries(
      [...dataOnlyVariants.value].map((name) => {
        const draft = state.value.drafts[name]
        const files = stringifyFormDocuments(
          activeDocuments(project, name, options),
        )
        return [name, { ...draft, files: { ...files, data: draft.files.data } }]
      }),
    )
  }
  function translationBlocker(applying = false) {
    const saved = state.value
    if (saved.pendingReconciliation) return { kind: 'reconciliation' as const }
    const drafts = Object.keys(saved.drafts).filter(
      (key) =>
        (!applying || key !== saved.selected) &&
        !dataOnlyVariants.value.has(key),
    )
    if (drafts.length) return { kind: 'drafts' as const, drafts }
  }

  function checkDrafts(applying = false) {
    if (translationBlocker(applying)) throw translationConflict()
  }

  function connectTranslations(tree: TreeNode) {
    canvas = tree
    const history = tree.operation?.workspace.history
    const detach = history?.guardNavigation((from, to) => {
      try {
        let target: Version
        const forward = from < to
        for (let i = from; i !== to; i += forward ? 1 : -1) {
          const step = steps.get(history.list()[forward ? i + 1 : i].data)
          if (!step) continue
          checkDrafts()
          const expected = forward ? step.before : step.after
          const current = target ?? state.value
          if (
            !isEqual(current.project, expected.project) ||
            current.selected !== expected.selected
          )
            throw translationConflict()
          target = forward ? step.after : step.before
        }
        if (target) {
          const drafts = translatedDrafts(target.project)
          if (!explicitPreviewOnly) {
            if (target.applied) applyTranslationPreview(target.applied)
            else clearTranslationPreview?.()
          }
          update({ ...state.value, ...target, drafts })
          translationRevision.value++
        }
        return true
      } catch {
        translationError.value = true
        return false
      }
    })
    return () => {
      detach?.()
      canvas = undefined
    }
  }

  function publishTranslations(
    project: FormDocumentProject,
    before: FormDocuments,
    after: FormDocuments,
    applying: boolean,
  ) {
    checkDrafts(applying)
    const saved = state.value
    if (
      applying &&
      saved.drafts[saved.selected] &&
      !isEqual(
        parseFormDocuments(saved.drafts[saved.selected].files, options),
        after,
      )
    )
      throw translationConflict()
    const { next, patches } = prepareTranslations(
      canvas,
      project,
      saved.selected,
      before,
      after,
      options,
    )
    const drafts = translatedDrafts(next)
    const operation = canvas.operation
    const history = operation?.workspace.history
    const checkpoint = history?.list()[history.current]?.data.operation.tree
    const capture = history && !isEqual(checkpoint, canvas.serialize())
    if (history?.locking) throw translationConflict()
    if (capture) operation.snapshotNow('update:node:props')
    // A material can veto a mutation. Roll back earlier nodes before exposing
    // a failed batch to the document session or recording a history entry.
    const rollback: (() => void)[] = []
    let conflicts: readonly string[] | void
    if (history) history.locking = true
    try {
      for (const [node, patch] of patches) {
        const previous = { ...node.props }
        rollback.push(() => {
          for (const key of Object.keys(patch)) {
            if (Object.prototype.hasOwnProperty.call(previous, key))
              node.props[key] = previous[key]
            else delete node.props[key]
          }
        })
        node.setProps(patch)
        if (
          Object.entries(patch).some(
            ([key, value]) => !isEqual(node.props[key], value),
          )
        )
          throw translationConflict()
      }
      if (applying || !explicitPreviewOnly)
        conflicts =
          saved.applied && !isEqual(saved.applied, before)
            ? applyPreview(after)
            : applyTranslationPreview(after)
    } catch (error) {
      rollback.reverse().forEach((restore) => restore())
      throw error
    } finally {
      if (history) history.locking = false
    }
    const updated = { ...saved, project: next, applied: after, drafts }
    update(updated)
    if (history) {
      operation.snapshotNow('update:translations')
      steps.set(history.list()[history.current].data, {
        before: version(saved),
        after: version(updated),
      })
    }
    translationRevision.value++
    return conflicts
  }

  function beginTranslationBatch() {
    checkDrafts()
    const tree = canvas
    if (!tree) throw translationConflict()
    const snapshot = tree.serialize()
    const saved = state.value
    const project =
      saved.project ??
      createFormDocumentProject(
        transformToFormDocuments(tree, undefined, options),
        options,
      )
    const before = activeDocuments(project, saved.selected, options)
    const controlled = new Map<string, ReadonlySet<string>>()
    function protectedSetting(id: string, path: string) {
      if (!controlled.has(id)) {
        const node = tree.find((child) => child.id === id)
        if (!node) return true
        controlled.set(id, translationReactionWrites?.(node) ?? new Set())
      }
      return [...controlled.get(id)].some(
        (key) =>
          key &&
          (path === key ||
            path.startsWith(key + '.') ||
            key.startsWith(path + '.')),
      )
    }
    function check() {
      checkDrafts()
      if (
        canvas !== tree ||
        saved.project !== state.value.project ||
        saved.selected !== state.value.selected ||
        !isEqual(snapshot, tree.serialize())
      )
        throw translationConflict()
    }
    return {
      review(rows: readonly TranslationRow[]) {
        check()
        const { after, issues, changes, count } = prepareTranslationBatch(
          before,
          saved.selected,
          rows,
          options,
          protectedSetting,
        )
        if (count)
          prepareTranslations(
            tree,
            project,
            saved.selected,
            before,
            after,
            options,
          )
        return {
          issues,
          changes,
          count,
          apply() {
            check()
            if (!count) throw translationConflict()
            return publishTranslations(project, before, after, false)
          },
        }
      },
    }
  }

  function commitTranslation(node: TreeNode, patch: TranslationPatch) {
    try {
      if (
        !canvas ||
        node.root !== canvas ||
        !canvas.find((child) => child === node)
      )
        throw translationConflict()
      checkDrafts()
      const saved = state.value
      const project =
        saved.project ??
        createFormDocumentProject(
          transformToFormDocuments(canvas, undefined, options),
          options,
        )
      const before = activeDocuments(project, saved.selected, options)
      const after = editTranslations(before, node, patch)
      if (!isEqual(before, after))
        publishTranslations(project, before, after, false)
    } catch (error) {
      translationError.value = true
      throw error
    }
  }

  function apply(documents: FormDocuments) {
    assertSafeDocumentUi(documents.ui, options)
    const saved = state.value
    const existing = saved.project
    if (canvas) {
      let source = existing
      if (!source) {
        try {
          source = createFormDocumentProject(
            transformToFormDocuments(canvas, undefined, options),
            options,
          )
        } catch {
          // A standalone JSON import can repair an invalid canvas.
        }
      }
      if (source) {
        const before = activeDocuments(source, saved.selected, options)
        if (translationsOnly(before, documents))
          return publishTranslations(source, before, documents, true)
      }
    }
    let name = saved.selected
    let next: FormDocumentProject
    if (!existing) {
      next = createFormDocumentProject(documents, options)
    } else {
      const variants = existing.variants.map((variant) => {
        const active = variant.name === saved.selected
        return {
          variant: active
            ? {
                ...variant,
                renames: current.value.renames,
                uiOverrides: current.value.uiOverrides,
              }
            : variant,
          active,
        }
      })
      const candidate = {
        ...existing,
        variants: variants.map(({ variant }) => variant),
      }
      const currentVariant = variants.find(({ active }) => active)?.variant
      const materialized = (variant: FormDocumentVariant) =>
        materializeFormDocumentVariant(candidate, variant.name, options)
      const matching =
        currentVariant && isEqual(materialized(currentVariant).ui, documents.ui)
          ? currentVariant
          : isEqual(existing.base.ui, documents.ui)
            ? undefined
            : variants
                .map(({ variant }) => variant)
                .find((variant) =>
                  isEqual(materialized(variant).ui, documents.ui),
                )
      if (matching) {
        name = matching.name
        next = {
          ...existing,
          variants: existing.variants.map((variant) =>
            variant.name === matching.name
              ? {
                  ...matching,
                  dataSchema: documents.dataSchema,
                  data: documents.data,
                }
              : variant,
          ),
        }
      } else {
        if (
          existing.variants.length &&
          !isEqual(existing.base.ui, documents.ui)
        )
          throw new DocumentValidationError([
            {
              path: '/ui',
              code: 'unmatched_variant_ui',
              message:
                'The UI does not match this project or any of its variants',
            },
          ])
        name = ''
        next = isEqual(existing.base.ui, documents.ui)
          ? {
              ...existing,
              base: documents,
              canvasDataSchema:
                existing.canvasDataSchema ?? existing.base.dataSchema,
            }
          : { base: documents, variants: existing.variants }
      }
    }
    const conflicts = applyPreview(documents)
    const drafts = { ...saved.drafts }
    delete drafts[name]
    update({
      ...saved,
      project: next,
      selected: name,
      applied: documents,
      drafts,
    })
    return conflicts
  }

  function resetDraft() {
    const saved = state.value
    const drafts = { ...saved.drafts }
    delete drafts[saved.selected]
    update({ ...saved, drafts })
  }

  function setExtensions(changes: Record<string, unknown>) {
    const extensions = { ...state.value.extensions }
    for (const [key, document] of Object.entries(changes)) {
      if (document === undefined) delete extensions[key]
      else
        Object.assign(
          extensions,
          readProjectExtensions({ [key]: document }, extensionValidators),
        )
    }
    update({
      ...state.value,
      extensions: Object.keys(extensions).length ? extensions : undefined,
    })
  }

  return {
    project,
    selected,
    files,
    reconciliation,
    cancelReconciliation,
    storageError,
    translationReport(tree: TreeNode) {
      if (!files.value)
        return createTranslationReport(
          transformToFormDocuments(tree, undefined, options),
          options,
        )
      const schema = translations.schema.value
      const ui = translations.ui.value
      if (schema.error || ui.error) throw schema.error ?? ui.error
      return createTranslationReport(
        { ui: ui.value, dataSchema: schema.value },
        options,
      )
    },
    translationModel,
    commitTranslation,
    beginTranslationBatch,
    connectTranslations,
    translationError,
    translationBlocker: computed(() => translationBlocker()),
    translationRevision: computed(() => translationRevision.value),
    appliedUi: computed(() => state.value.applied?.ui),
    // Resolve only the requested snapshot. Invalid drafts must not block other sources.
    previewSources: computed(() => {
      const { project, drafts, applied } = state.value
      const sources: {
        id: string
        kind: 'base' | 'variant' | 'draft' | 'applied'
        name?: string
        read: () => FormDocuments
      }[] = []
      if (project) {
        sources.push({ id: 'base', kind: 'base', read: () => project.base })
        for (const { name } of project.variants)
          sources.push({
            id: 'variant:' + name,
            kind: 'variant',
            name,
            read: () => activeDocuments(project, name, options),
          })
      }
      for (const [name, draft] of Object.entries(drafts))
        sources.push({
          id: 'draft:' + name,
          kind: 'draft',
          name,
          read: () => parseFormDocuments(draft.files, options),
        })
      if (applied)
        sources.push({ id: 'applied', kind: 'applied', read: () => applied })
      return sources
    }),
    extensions: computed(() => state.value.extensions),
    setExtensions,
    setExtension(key: string, document: unknown) {
      setExtensions({ [key]: document })
    },
    exportArchive(canvas: ITreeNode) {
      return stringifyDocumentProject(canvas, state.value)
    },
    readArchive(source: string) {
      return parseDocumentProject(source, options, extensionValidators)
    },
    importArchive(archive: DocumentProjectArchive, tree?: TreeNode) {
      const { state: restored } = validateDocumentProjectArchive(
        archive,
        options,
        extensionValidators,
      )
      reconciliation.value = undefined
      update(restored)
      if (tree) restoreReconciliation(tree)
    },
    restoreReconciliation,
    hasDraft: computed(() =>
      Object.prototype.hasOwnProperty.call(state.value.drafts, selected.value),
    ),
    generate,
    choose,
    addVariant,
    edit,
    reviewRename: (change: DocumentPropertyRename) => reviewChange(change),
    reviewMove: (change: DocumentPropertyMove) => reviewChange(change),
    apply,
    resetDraft,
    restorePreview() {
      const applied = state.value.applied
      if (applied) {
        assertSafeDocumentUi(applied.ui, options)
        applyPreview(applied)
      }
    },
    clearPreview() {
      update({ ...state.value, applied: undefined })
    },
    install(project: FormDocumentProject) {
      reconciliation.value = undefined
      update({ ...emptyProject(), project })
    },
  }
}

export type DocumentProject = ReturnType<typeof useDocumentProject>
