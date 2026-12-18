import type { InjectionKey } from 'vue'
import { isField, type Form } from '@formivue/core'
import {
  executeConnector,
  type ConnectorDocument,
  type ConnectorTransport,
} from '@formivue/connectors'
import type { SuggestionLoader } from '@formivue-design/shadcn-advanced-runtime'
import { normalizeOptionLabel } from '@formivue-design/vue-ui'
import { message } from '../../../shared/language'

type ProjectSources = () => ConnectorDocument | undefined
export const SuggestionSourcesKey: InjectionKey<ProjectSources> = Symbol(
  'Project suggestion sources',
)

export function sourcesFor(doc: ConnectorDocument | undefined, path: string) {
  return (
    doc?.connectors.filter(
      (item) => item.output.kind === 'options' && item.output.field === path,
    ) ?? []
  )
}

export function suggestionSource(
  doc: ConnectorDocument | undefined,
  field: string,
  connector?: string,
) {
  const choices = sourcesFor(doc, field)
  return connector
    ? choices.find((item) => item.id === connector)
    : choices.length === 1
      ? choices[0]
      : undefined
}

// Authorization belongs to this preview, never to the imported schema.
export function previewSuggestions(
  sources: ProjectSources,
  current: () => Form,
  transport?: ConnectorTransport,
): SuggestionLoader {
  const accepted = new Set<string>()
  return async ({ field, query, prefix, connector, signal }) => {
    const form = current()
    const target = form.query(field).take()
    const source = suggestionSource(sources(), field, connector)
    if (!source || !isField(target))
      throw new Error('Unavailable suggestion source')
    const definition = JSON.stringify(source)
    const inputs = new Map<string, unknown>()
    const request: ConnectorTransport =
      transport ??
      ((url, init) => {
        const fixture =
          source.method === 'GET' && url === '/formivue-cities.json'
        if (!fixture && !accepted.has(definition)) {
          const prompt = message([
            'Allow this connector to send searches and its configured parameters while this preview is open?',
            'Autoriser ce connecteur à envoyer les recherches et les paramètres configurés pendant cette prévisualisation ?',
            '¿Permitir que este conector envíe búsquedas y parámetros configurados durante esta vista previa?',
          ])
          const params = source.parameters.map(
            (p) => p.name + ' ← ' + ('field' in p ? p.field : p.value),
          )
          if (
            !window.confirm(
              [prompt, source.method + ' ' + source.url, ...params].join('\n'),
            )
          )
            throw new Error('Cancelled')
          accepted.add(definition)
        }
        return fetch(url, init)
      })
    const dynamic = source.parameters.some(
      (p) => 'field' in p && p.field === field,
    )
    const result = await executeConnector(
      {
        ...source,
        parameters: source.parameters.map((p) =>
          'value' in p && p.value === '$prefix' ? { ...p, value: prefix } : p,
        ),
      },
      (path) => {
        if (path === field) return query
        const item = form.query(path).take()
        if (!isField(item)) throw new Error('Missing parameter')
        inputs.set(path, item.value)
        return item.value
      },
      request,
      signal,
    )
    if (
      result.kind !== 'options' ||
      current() !== form ||
      form.query(field).take() !== target ||
      !sourcesFor(sources(), field).some(
        (item) => JSON.stringify(item) === definition,
      ) ||
      [...inputs].some(
        ([key, value]) => !Object.is(form.getValuesIn(key), value),
      )
    )
      throw new Error('Stale suggestions')
    const needle = normalizeOptionLabel(query)
    return dynamic
      ? result.options
      : result.options.filter((item) =>
          [item.label, String(item.value)].some((s) =>
            normalizeOptionLabel(s).includes(needle),
          ),
        )
  }
}
