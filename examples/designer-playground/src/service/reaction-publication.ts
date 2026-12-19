import type { WorkflowDocument, WorkflowPublication } from '@formivue/workflow'
import type { ConnectorDocument } from '@formivue/connectors'
import type { InjectionKey } from 'vue'
import type { Scalar } from '@formivue/shared/expressions'
import { message } from '../../../shared/language'

export const ReactionWorkflowKey: InjectionKey<
  () => WorkflowDocument | undefined
> = Symbol()

// Only the paths in this policy can leave the simulator. The same catalog
// drives the picker, but the runtime always builds its own projection.
export function publishedSources(
  doc?: WorkflowDocument,
  connectors?: ConnectorDocument,
) {
  const sources: {
    scope: 'context' | 'steps'
    path: string
    type: string
    label: string
  }[] = (
    doc ? ['locale', 'workflow', 'status', 'requester', 'stepId'] : ['locale']
  ).map((path) => ({
    scope: 'context',
    path,
    type: 'string',
    label: message(['Context', 'Contexte', 'Contexto']),
  }))
  for (const step of doc?.steps ?? []) {
    if (
      !/^[\w\p{L}\p{N}-]+$/u.test(step.id) ||
      ['constructor', 'prototype', '__proto__'].includes(step.id) ||
      step.id.length > 1017
    )
      continue
    const add = (name: string, type = 'string') =>
      sources.push({
        scope: 'steps',
        path: step.id + '.' + name,
        label: step.name,
        type,
      })
    add('status')
    if (!step.kind) add('actor')
    if (
      step.kind === 'connector' &&
      connectors?.connectors.some(
        (c) => c.id === step.ref && c.output.kind === 'value',
      )
    )
      add('value', 'unknown')
  }
  return sources
}

export function projectPublication(
  doc: WorkflowDocument,
  connectors: ConnectorDocument | undefined,
  data?: WorkflowPublication,
) {
  const values: Record<string, Scalar> = {}
  if (data)
    for (const { scope, path } of publishedSources(doc, connectors)) {
      const [id, key] = path.split('.')
      const source =
        scope === 'context'
          ? data
          : Object.prototype.hasOwnProperty.call(data.steps, id)
            ? data.steps[id]
            : undefined
      if (!source || (key === 'value' && source.status !== 'success')) continue
      const value = Object.getOwnPropertyDescriptor(source, key ?? id)?.value
      if (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'boolean' ||
        Number.isFinite(value)
      )
        values['$' + scope + '.' + path] = value
    }
  return values
}
