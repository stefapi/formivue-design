import {
  compileDeclarativeReactions,
  type DeclarativeReactions,
} from './declarative'
import { DocumentValidationError } from './document-json'

type Path = readonly (string | null)[]
export interface ReactionLocation {
  data: Path
  address: Path
  layout?: boolean
}
export interface ReactionRelocation {
  before: ReactionLocation
  after: ReactionLocation
}

function same(a: Path, b: Path) {
  return a.length === b.length && a.every((part, i) => part === b[i])
}
function matches(path: Path, prefix: Path) {
  return (
    prefix.length <= path.length &&
    prefix.every(
      (key, i) =>
        key === path[i] || (key === null && /^\d+$/.test(path[i] ?? '')),
    )
  )
}
function refuse(path: string): never {
  throw new DocumentValidationError([
    {
      path,
      code: 'ambiguous_reaction_path',
      severity: 'error',
      message: 'Cannot safely rewrite this reaction reference',
    },
  ])
}

function row(path: Path, levels: number) {
  for (let i = path.length - 1; i >= 0; i--)
    if (path[i] === null && levels-- === 0) return path.slice(0, i + 1)
}

/** Resolve references against both snapshots, before committing any edits. */
export function relocateReactions(
  input: unknown,
  owner: ReactionRelocation,
  locations: readonly ReactionRelocation[],
  fallback?: { from: Path; to: Path },
): DeclarativeReactions | undefined {
  try {
    compileDeclarativeReactions(input)
  } catch {
    refuse('x-declarative-reactions')
  }
  let changed = false
  const json = JSON.stringify(input, (_, value) => {
    if (value?.kind !== 'ref' || !['field', 'row'].includes(value.scope))
      return value
    const original: string = value.path
    const relative = value.scope === 'row'
    const updated = relocatePath(
      original,
      relative,
      owner,
      locations,
      fallback,
      refuse,
    )
    if (updated === original) return value
    changed = true
    return { ...value, path: updated }
  })
  if (!changed) return
  const result = JSON.parse(json)
  try {
    compileDeclarativeReactions(result)
  } catch {
    refuse('x-declarative-reactions')
  }
  return result
}

export function relocatePath(
  original: string,
  relative: boolean,
  owner: ReactionRelocation,
  locations: readonly ReactionRelocation[],
  fallback: { from: Path; to: Path } | undefined,
  refuse: (path: string) => never,
): string {
  const up = relative ? original.match(/^(?:\^\.)*/u)![0] : ''
  const parts = original
    .slice(up.length)
    .split('.')
    .map((key) => (key === '*' ? null : key))
  const base = relative ? row(owner.before.data, up.length / 2) : []
  const nextBase = relative ? row(owner.after.data, up.length / 2) : []
  if (!base || !nextBase) refuse(original)
  const path = [...base, ...parts]
  const modes =
    relative || parts.includes(null)
      ? (['data'] as const)
      : (['data', 'address'] as const)
  // Prefer the most specific prefix. A data-only path can have no widget.
  // Two different widgets at that prefix must never be guessed apart.
  function resolve(inputPath: Path, reverse: boolean) {
    let best = 0
    let target: Path = inputPath
    let conflict = false
    let touched = false
    let source: ReactionRelocation | undefined
    function consider(from: Path, to: Path, location?: ReactionRelocation) {
      if (!from.length || from.length < best || !matches(inputPath, from))
        return
      const indices = inputPath.filter((_, i) => from[i] === null)
      const next = [
        ...to.map((key) => (key === null ? indices.shift()! : key)),
        ...inputPath.slice(from.length),
      ]
      if (from.length > best) {
        source = location
        best = from.length
        target = next
        conflict = false
        touched = false
      } else {
        if (!same(next, target) || (source && location && source !== location))
          conflict = true
        source ??= location
      }
      touched ||= !same(next, inputPath)
    }
    if (fallback) {
      if (reverse) consider(fallback.to, fallback.from)
      else consider(fallback.from, fallback.to)
    }
    for (const entry of locations) {
      const from = reverse ? entry.after : entry.before
      const to = reverse ? entry.before : entry.after
      for (const mode of modes)
        if (mode !== 'data' || !from.layout)
          consider(from[mode], to[mode], entry)
    }
    if (conflict && touched) refuse(original)
    return { target, source }
  }
  const { target, source } = resolve(path, false)
  const back = resolve(target, true)
  if (!same(back.target, path) || source !== back.source) refuse(original)
  if (!matches(target, nextBase)) refuse(original)
  const suffix = target.slice(nextBase.length)
  if (suffix.some((key) => key !== null && /[.*]/u.test(key))) refuse(original)
  return up + suffix.map((key) => key ?? '*').join('.')
}
