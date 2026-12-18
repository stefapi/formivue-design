import {
  applies,
  record,
  text,
  validCondition,
  validateSequential,
  type WorkflowDocument,
  type WorkflowGraph,
  type WorkflowTransition,
  type AutomaticOutcome,
  type SequentialWorkflow,
} from './definition'

export function validateWorkflowDocument(
  input: unknown,
): asserts input is WorkflowDocument {
  if (record(input, ['version', 'name', 'steps']) && input.version === '1.0')
    return validateSequential(input)
  if (
    !record(input, ['version', 'name', 'steps', 'transitions']) ||
    input.version !== '2.0' ||
    !Array.isArray(input.transitions)
  )
    throw new Error('Invalid workflow definition')
  if (!text(input.name) || !Array.isArray(input.steps) || !input.steps.length)
    throw new Error('Invalid workflow steps')
  const ids = new Set<string>()
  const automatic = new Set<string>()
  for (const step of input.steps) {
    if (
      !record(step, ['id', 'name', 'role', 'kind', 'ref']) ||
      !text(step.id) ||
      !text(step.name) ||
      ids.has(step.id)
    )
      throw new Error('Invalid workflow step')
    if ('kind' in step) {
      if (
        (step.kind !== 'rule' && step.kind !== 'connector') ||
        !text(step.ref) ||
        'role' in step
      )
        throw new Error('Invalid automatic step')
      automatic.add(step.id)
    } else if (!text(step.role) || 'ref' in step)
      throw new Error('Invalid approval')
    ids.add(step.id)
  }
  const closed = new Set<string>()
  const outgoing = new Map<string | null, WorkflowTransition[]>()
  const degree = new Map([...ids].map((id) => [id, 0]))
  for (const item of input.transitions) {
    if (
      !record(item, ['from', 'on', 'to', 'when', 'limit']) ||
      !(item.from === null
        ? item.on === 'submit'
        : text(item.from) &&
          ids.has(item.from) &&
          (automatic.has(item.from)
            ? item.on === 'success' || item.on === 'failure'
            : item.on === 'approve' ||
              item.on === 'return' ||
              item.on === 'reject')) ||
      !text(item.to) ||
      !ids.has(item.to) ||
      ('when' in item && !validCondition(item.when)) ||
      ('limit' in item &&
        (item.from === null ||
          !Number.isSafeInteger(item.limit) ||
          Number(item.limit) < 1 ||
          Number(item.limit) > 1000))
    )
      throw new Error('Invalid workflow transition')
    const edge = item as unknown as WorkflowTransition
    const key = JSON.stringify([edge.from, edge.on])
    if (closed.has(key))
      throw new Error('Unreachable transition after fallback')
    if (!edge.when && !edge.limit) closed.add(key)
    if (!outgoing.has(edge.from)) outgoing.set(edge.from, [])
    outgoing.get(edge.from).push(edge)
    if (edge.from !== null && !edge.limit)
      degree.set(edge.to, degree.get(edge.to) + 1)
  }
  if (!closed.has(JSON.stringify([null, 'submit'])))
    throw new Error('Missing start fallback')
  const reached = new Set<string | null>([null])
  for (const id of reached)
    for (const edge of outgoing.get(id) ?? []) reached.add(edge.to)
  if (reached.size !== ids.size + 1)
    throw new Error('Unreachable workflow step')
  // Removing bounded edges must leave a DAG, including self-loops.
  const queue = [...ids].filter((id) => !degree.get(id))
  for (const id of queue)
    for (const edge of outgoing.get(id) ?? []) {
      if (edge.limit) continue
      const n = degree.get(edge.to) - 1
      degree.set(edge.to, n)
      if (!n) queue.push(edge.to)
    }
  if (queue.length !== ids.size) throw new Error('Unbounded workflow cycle')
}

// Compile optional sequential approvals into ordered choices at each source.
export function toWorkflowGraph(doc: SequentialWorkflow): WorkflowGraph {
  validateSequential(doc)
  const transitions: WorkflowTransition[] = []
  for (let i = -1; i < doc.steps.length; i++) {
    for (let j = i + 1; j < doc.steps.length; j++) {
      const target = doc.steps[j]
      transitions.push({
        from: i < 0 ? null : doc.steps[i].id,
        on: i < 0 ? 'submit' : 'approve',
        to: target.id,
        ...(target.when ? { when: { ...target.when } } : {}),
      })
      if (!target.when) break
    }
  }
  return {
    version: '2.0',
    name: doc.name,
    steps: doc.steps.map(({ id, name, role }) => ({ id, name, role })),
    transitions,
  }
}

export function graphRouter(doc: WorkflowGraph) {
  const steps = new Map(doc.steps.map((step) => [step.id, step]))
  const matches: boolean[][] = []
  const counts = new Map<number, number>()
  let enabled: boolean[] = []
  function next(from: string | null, on: WorkflowTransition['on']) {
    const index = doc.transitions.findIndex(
      (edge, i) =>
        edge.from === from &&
        edge.on === on &&
        enabled[i] &&
        (!edge.limit || (counts.get(i) ?? 0) < edge.limit),
    )
    if (index < 0) return undefined
    counts.set(index, (counts.get(index) ?? 0) + 1)
    return steps.get(doc.transitions[index].to)
  }
  function activate(row: unknown) {
    if (
      !Array.isArray(row) ||
      row.length !== doc.transitions.length ||
      !doc.transitions.every(
        (edge, i) => typeof row[i] === 'boolean' && (edge.when || row[i]),
      )
    )
      throw new Error('Invalid workflow snapshot conditions')
    enabled = row.slice()
  }
  // An automatic step may produce a value that does not exist at submission.
  // Freeze only the current segment up to the next automatic boundary.
  const automatic = doc.steps.some((step) => step.kind)
  function evaluate(
    values: object,
    from: string | null = null,
    on: AutomaticOutcome | 'submit' = 'submit',
  ) {
    if (!automatic)
      return doc.transitions.map(
        (edge) => !edge.when || applies(edge.when, values),
      )
    const row = doc.transitions.map((edge) => !edge.when)
    const sources = new Set([from])
    for (const source of sources)
      doc.transitions.forEach((edge, i) => {
        if (edge.from !== source || (source === from && edge.on !== on)) return
        row[i] = !edge.when || applies(edge.when, values)
        if (row[i] && !steps.get(edge.to).kind) sources.add(edge.to)
      })
    return row
  }
  return {
    matches,
    evaluate,
    start(row: unknown) {
      activate(row)
      matches.push(enabled)
      counts.clear()
      return next(null, 'submit')
    },
    activate,
    next,
  }
}
