import { createForm, isField, type Form } from '@formivue/core'
import {
  createConnectorReader,
  executeConnector,
  type ConnectorDocument,
  type ConnectorTransport,
  type ResolveHeader,
} from '@formivue/connectors'
import {
  createRuleEngine,
  type FooterDefinition,
  type RuleDocument,
} from '@formivue/rules'
import type { WorkflowExecutor } from '@formivue/workflow'
import { message } from '../../../shared/language'

import { isPlaygroundPost, playgroundTransport } from './structure-demo'

interface Resources {
  context?: Record<string, unknown>
  rules?: RuleDocument
  connectors?: ConnectorDocument
  preview?: Form
  footers?: readonly FooterDefinition[]
  path?: (path: string) => string
  transport?: ConnectorTransport
  resolve?: ResolveHeader
}

export function workflowResources({ rules, connectors }: Resources) {
  return {
    rule: rules?.rules.filter((rule) => rule.enabled !== false) ?? [],
    connector: connectors?.connectors ?? [],
  }
}

// Only the playground owns network authorization. Imported definitions
// cannot silently submit form data from the simulator.
const browserTransport: ConnectorTransport = (url, init) => {
  if (init.method === 'POST' && isPlaygroundPost({ url, method: init.method }))
    return playgroundTransport(url, init)
  const fixture =
    init.method === 'GET' &&
    [
      '/formivue-cities.json',
      '/travel-quote.json',
      '/travel-policy.json',
    ].includes(url)
  if (
    !fixture &&
    !window.confirm(
      message([
        'Send workflow request with form parameters?',
        'Envoyer la requête du circuit avec les paramètres du formulaire ?',
        '¿Enviar la solicitud del circuito con los parámetros del formulario?',
      ]) +
        '\n' +
        init.method +
        ' ' +
        url +
        '\n' +
        (init.body ?? ''),
    )
  )
    throw new Error('Request cancelled')
  return fetch(url, init)
}

function registerTarget(form: Form, path: string) {
  const marker = path.indexOf('.*.')
  if (marker < 0) {
    if (!form.query(path).take()) form.createField({ name: path })
    return
  }
  const prefix = path.slice(0, marker)
  const rows = form.getValuesIn(prefix)
  if (Array.isArray(rows))
    rows.forEach((_, i) =>
      registerTarget(form, prefix + '.' + i + '.' + path.slice(marker + 3)),
    )
}

export function workflowExecutor(resources: Resources): WorkflowExecutor {
  const {
    preview,
    footers,
    transport = browserTransport,
    path = (key) => key,
  } = resources
  const catalog = workflowResources(resources)
  return async (step, values, signal, execution) => {
    signal.throwIfAborted()
    const original = JSON.stringify(values)
    const unchanged = () =>
      preview && original === JSON.stringify(preview.values)
    const form = createForm({ values })
    try {
      if (step.kind === 'rule') {
        const rule = catalog.rule.find((item) => item.id === step.ref)
        if (!rule) throw new Error('Unknown rule')
        const target = unchanged() ? preview : form
        if (target === form)
          for (const action of [...rule.then, ...(rule.else ?? [])])
            registerTarget(form, action.target)
        createRuleEngine({
          form: target,
          rules: { version: '1.0', rules: [rule] },
          footers,
        }).applyRule(rule.id)
        return JSON.parse(JSON.stringify(target.values))
      }
      const connector = catalog.connector.find((item) => item.id === step.ref)
      if (!connector) throw new Error('Unknown connector')
      const target = path(connector.output.field)
      const field: unknown = preview?.query(target).take()
      if (preview && !isField(field))
        throw new Error('Unavailable connector target')
      const result = await executeConnector(
        connector,
        createConnectorReader((key) => form.getValuesIn(path(key)), {
          context: execution && {
            ...resources.context,
            requester: execution.requester,
            workflow: execution.workflow,
            stepId: execution.stepId,
          },
          steps: execution?.steps,
        }),
        transport,
        signal,
        resources.resolve,
      )
      signal.throwIfAborted()
      execution?.publish(
        result.kind === 'options' ? result.options : result.value,
      )
      if (result.kind === 'options') {
        if (isField(field) && unchanged()) field.setDataSource(result.options)
      } else {
        form.setValuesIn(target, result.value)
        if (isField(field) && unchanged()) {
          field.setValue(result.value)
          return JSON.parse(JSON.stringify(preview.values))
        }
      }
      return JSON.parse(JSON.stringify(form.values))
    } finally {
      form.onUnmount()
    }
  }
}
