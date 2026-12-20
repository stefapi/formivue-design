export interface VariableReference {
  scope:
    | 'field'
    | 'row'
    | 'self'
    | 'dependency'
    | 'context'
    | 'steps'
    | 'results'
    | 'event'
    | 'error'
  path: string
}
export interface VariableSource extends VariableReference {
  label?: string
  type?: string
  alias?: string
  property?: string
}

export function variablePath({ scope, path }: VariableReference) {
  return ['context', 'steps', 'results', 'event', 'error'].includes(scope)
    ? '$' + scope + '.' + path
    : path
}

const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// The host supplies the complete allow-list. No values are read or inferred.
export function createVariableCatalog<T extends VariableSource>(
  sources: readonly T[],
) {
  const keys = new Map<string, T | null>()
  const key = ({ scope, path }: VariableReference) => scope + ':' + path
  for (const source of sources) {
    const id = key(source)
    keys.set(id, keys.has(id) ? null : source)
  }
  // Build the search index only when a picker actually opens.
  let entries: { source: T; text: string }[] | undefined
  function resolve(ref?: VariableReference) {
    if (!ref) return { status: 'unset' } as const
    const source = keys.get(key(ref))
    if (source === null) return { status: 'ambiguous' } as const
    if (!source) return { status: 'missing' } as const
    return { status: 'available', source } as const
  }
  return {
    resolve,
    typeOf(
      ref: VariableReference,
    ): 'number' | 'string' | 'boolean' | 'null' | 'unknown' | undefined {
      const match = resolve(ref)
      if (match.status !== 'available') return undefined
      const { type } = match.source
      return type === 'string' ||
        type === 'number' ||
        type === 'boolean' ||
        type === 'null'
        ? type
        : 'unknown'
    },
    search(query: string) {
      if (!query.trim()) return sources.slice()
      entries ??= sources.map((source) => {
        const { scope, label, type, alias, property } = source
        return {
          source,
          text: normalize(
            [scope, variablePath(source), label, type, alias, property].join(
              ' ',
            ),
          ),
        }
      })
      const words = normalize(query.trim()).split(/\s+/)
      return entries
        .filter(({ text }) => words.every((word) => text.includes(word)))
        .map(({ source }) => source)
    },
  }
}
