import { parseActionDocument, parseActionLibrary } from '@formivue/actions'
import { DocumentValidationError } from './document-json'
import { relocatePath, type ReactionRelocation } from './reaction-rename'

function refuse(path: string): never {
  throw new DocumentValidationError([
    {
      path,
      code: 'ambiguous_action_path',
      severity: 'error',
      message: 'Cannot safely rewrite this action reference',
    },
  ])
}

/** A null owner denotes a form library, which has no unique calling row. */
export function relocateActions(
  input: unknown,
  owner: ReactionRelocation | null,
  locations: readonly ReactionRelocation[],
  fallback?: Parameters<typeof relocatePath>[4],
  page?: { from: string; to: string; ambiguous: boolean },
) {
  const parse = owner ? parseActionDocument : parseActionLibrary
  const root = { data: [], address: [] }
  let changed = false
  function rewrite(path: string, relative = false) {
    const next = relocatePath(
      path,
      relative,
      owner ?? { before: root, after: root },
      locations,
      fallback,
      refuse,
    )
    changed ||= next !== path
    return next
  }
  try {
    const source = parse(input)
    const json = JSON.stringify(source, (_, value) => {
      if (!value || typeof value !== 'object') return value
      if (
        value.kind === 'ref' &&
        (value.scope === 'field' || value.scope === 'row')
      )
        return { ...value, path: rewrite(value.path, value.scope === 'row') }
      if (
        page &&
        value.type === 'flow.goTo' &&
        (value.step === page.from || value.step === page.to)
      ) {
        if (!owner || page.ambiguous || value.step === page.to)
          refuse(value.step)
        changed = true
        return { ...value, step: page.to }
      }
      if (
        typeof value.field === 'string' &&
        typeof value.type === 'string' &&
        (value.type.startsWith('field.') || value.type === 'reaction.run')
      )
        return { ...value, field: rewrite(value.field) }
      if (value.type === 'form.patch') {
        const entries = Object.entries(value.values).map(([path, expr]) => [
          rewrite(path),
          expr,
        ])
        const values = Object.fromEntries(entries)
        if (Object.keys(values).length !== entries.length) refuse('form.patch')
        return { ...value, values }
      }
      return value
    })
    if (changed) return parse(JSON.parse(json))
  } catch (error) {
    if (error instanceof DocumentValidationError) throw error
    refuse(owner ? 'x-actions' : 'x-action-library')
  }
}
