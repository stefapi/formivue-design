import {
  createVariableCatalog,
  type StructureIssue,
  type StructureValidation,
  type VariableSource,
} from '@formivue-design/structure-editor'
import {
  compileExpression,
  ExpressionError,
  type Expression,
  type ExpressionType,
} from '@formivue/shared/expressions'
import { messages } from '../expressions/messages'
import {
  decodeReaction,
  targetType,
  type ReactionContext,
  type ReactionDocument,
  type ReactionDependency,
  type Row,
} from './model'

const captions = {
  reaction: ['Reaction', 'Réaction', 'Reacción'],
  dependencies: ['Dependencies', 'Dépendances', 'Dependencias'],
  dependency: ['Dependency', 'Dépendance', 'Dependencia'],
  when: ['If', 'Si', 'Si'],
  fulfill: ['Then', 'Alors', 'Entonces'],
  otherwise: ['Else', 'Sinon', 'Si no'],
  expression: ['Value', 'Valeur', 'Valor'],
  alias: ['Invalid alias', 'Alias invalide', 'Alias inválido'],
  duplicate: ['Duplicate alias', 'Alias en double', 'Alias duplicado'],
  source: [
    'Unavailable or ambiguous source',
    'Source indisponible ou ambiguë',
    'Fuente no disponible o ambigua',
  ],
}
export function caption(key: keyof typeof captions, locale?: string) {
  return captions[key][
    locale?.startsWith('fr') ? 1 : locale?.startsWith('es') ? 2 : 0
  ]
}

// A property belongs to the source authorized by the host. A dependency
// exposes that specific property to expressions under its local alias.
function resolveDependencies(
  dependencies: readonly ReactionDependency[],
  context: ReactionContext,
) {
  const groups = new Map<string, VariableSource[]>()
  for (const source of context.sources) {
    if (source.scope === 'dependency') continue
    const property = source.property ?? 'value'
    if (!groups.has(property)) groups.set(property, [])
    groups.get(property).push(source)
  }
  const catalogs = new Map(
    Array.from(
      groups,
      ([property, sources]) =>
        [property, createVariableCatalog(sources)] as const,
    ),
  )
  const counts = new Map<string, number>()
  for (const { name } of dependencies)
    counts.set(name, (counts.get(name) ?? 0) + 1)
  const sources: VariableSource[] = [...(groups.get('value') ?? [])]
  const problems = dependencies.map(({ source, name, property }) => {
    const issues: ('alias' | 'duplicate' | 'source')[] = []
    if (
      !/^[\p{L}_][\p{L}\p{N}_-]*$/u.test(name) ||
      name.length > 1024 ||
      ['__proto__', 'constructor', 'prototype'].includes(name)
    )
      issues.push('alias')
    else if (counts.get(name) > 1) issues.push('duplicate')
    const match = catalogs.get(property ?? 'value')?.resolve(source)
    if (match?.status !== 'available') issues.push('source')
    else if (!issues.length)
      sources.push({
        scope: 'dependency',
        path: name,
        alias: name,
        label: match.source.label,
        property: property ?? 'value',
        type: match.source.type,
      })
    return issues
  })
  return { sources, problems }
}

export function reactionSources(
  dependencies: readonly ReactionDependency[],
  context: ReactionContext,
) {
  return resolveDependencies(dependencies, context).sources
}

export function validateReaction(
  root: Row,
  context: ReactionContext,
): StructureValidation<ReactionDocument> {
  let decoded: ReturnType<typeof decodeReaction>
  try {
    decoded = decodeReaction(root)
  } catch {
    return { status: 'rejected', reason: 'invalid-reaction-structure' }
  }
  const { document, list, when, fulfill, otherwise } = decoded
  const { sources, problems } = resolveDependencies(
    document.dependencies,
    context,
  )
  const issues: StructureIssue[] = []
  problems.forEach((codes, index) => {
    for (const code of codes)
      issues.push({
        id: list.children[index].id,
        severity: 'error',
        code,
        field: code === 'source' ? 'source' : 'name',
        message: caption(code, context.locale),
      })
  })
  const { typeOf } = createVariableCatalog(sources)
  function check(
    row: Row,
    expression: Expression,
    expectedType: ExpressionType,
  ) {
    try {
      compileExpression(expression, { typeOf, expectedType })
    } catch (error) {
      if (!(error instanceof ExpressionError)) throw error
      issues.push({
        id: row.id,
        field: 'expression',
        severity: 'error',
        code: error.code,
        message:
          messages(context.locale)(error.code) +
          (error.path ? ' · ' + error.path : ''),
      })
    }
  }
  if (when) check(when, document.when, 'boolean')
  for (const [row, actions] of [
    [fulfill, document.fulfill],
    [otherwise, document.otherwise],
  ] as const) {
    actions?.forEach((action, index) =>
      check(
        row.children[index].children[0],
        action.value,
        targetType(action.property, context),
      ),
    )
  }
  return issues.length
    ? { status: 'draft', issues }
    : { status: 'valid', document }
}
