import { clone } from '@formivue/shared'
import type { IReaction, ReactionCompatibility, ReactionDraft } from './types'
import { FieldProperties } from './properties'

const stateKeys = new Set(FieldProperties.map(({ key }) => key))
function record(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
}

// This checks representability only. It never compiles expressions or grants trust.
export function inspectReactionCompatibility(
  value: unknown,
): ReactionCompatibility {
  if (value === undefined) return { mode: 'editable', partial: false }
  if (Array.isArray(value)) return { mode: 'preserve', reason: 'multiple' }
  if (typeof value === 'function')
    return { mode: 'preserve', reason: 'function' }
  if (typeof value === 'string')
    return { mode: 'preserve', reason: 'expression' }
  if (!record(value)) return { mode: 'preserve', reason: 'unsupported' }
  const { dependencies, fulfill } = value
  if (
    dependencies !== undefined &&
    (!Array.isArray(dependencies) ||
      !dependencies.every(
        (row) =>
          record(row) &&
          Object.entries(row).every(
            ([key, v]) =>
              ['name', 'source', 'property', 'type'].includes(key) &&
              (v === undefined || typeof v === 'string'),
          ) &&
          (!row.source || !!row.name),
      ))
  )
    return { mode: 'preserve', reason: 'dependencies' }
  if (fulfill !== undefined) {
    if (
      !record(fulfill) ||
      (fulfill.run !== undefined && typeof fulfill.run !== 'string')
    )
      return { mode: 'preserve', reason: 'unsupported' }
    const { state } = fulfill
    if (
      state !== undefined &&
      (!record(state) ||
        !Object.entries(state).every(
          ([key, v]) =>
            stateKeys.has(key) &&
            typeof v === 'string' &&
            /^\{\{[\s\S]+\}\}$/.test(v),
        ))
    )
      return { mode: 'preserve', reason: 'state' }
  }
  return {
    mode: 'editable',
    partial:
      Object.keys(value).some((k) => k !== 'dependencies' && k !== 'fulfill') ||
      Object.keys(fulfill ?? {}).some((k) => k !== 'state' && k !== 'run'),
  }
}

// Keep unowned branches out of the settings form, including schema patches and
// application metadata. A removed state key must not reappear after merging.
export function openReactionDraft(value: unknown) {
  const compatibility = inspectReactionCompatibility(value)
  if (compatibility.mode === 'preserve') return compatibility
  const { dependencies, fulfill, ...rest } = (value ?? {}) as IReaction
  const { state, run, ...other } = fulfill ?? {}
  const draft: ReactionDraft = {}
  if (dependencies)
    draft.dependencies = clone(dependencies) as ReactionDraft['dependencies']
  if (state || run !== undefined) {
    draft.fulfill = {}
    if (state) draft.fulfill.state = { ...state } as Record<string, string>
    if (run !== undefined) draft.fulfill.run = run
  }
  return {
    ...compatibility,
    draft,
    commit(next: ReactionDraft): IReaction {
      const result: IReaction = { ...rest }
      // ArrayTable seeds a placeholder on mount even for a reaction without
      // dependencies. Don't introduce that row into an existing document.
      if (
        next.dependencies &&
        (dependencies ||
          next.dependencies.some((row) => row.source || row.name))
      )
        result.dependencies = next.dependencies
      if (fulfill || next.fulfill)
        result.fulfill = { ...other, ...next.fulfill }
      return result
    },
  }
}
