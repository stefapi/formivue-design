import { check, record, bodyPath, path, text, safe, scalar } from './validation'

export type ConnectorPart = { name: string } & (
  { kind: 'literal'; value: string } | { kind: 'field' | 'file'; path: string }
)
export type ConnectorFormatBody =
  | { kind: 'text' | 'xml'; template: string }
  | { kind: 'urlencoded' | 'multipart'; parts: ConnectorPart[] }

export const bodyMime = {
  text: 'text/plain',
  xml: 'application/xml',
  urlencoded: 'application/x-www-form-urlencoded',
  multipart: 'multipart/form-data',
} as const

function interpolate(template: string, replace: (key: string) => string) {
  return template.replace(/\\?\{\{([\s\S]*?)\}\}|\{\{/g, (match, key) => {
    if (match.startsWith('\\')) return match.slice(1)
    check(bodyPath(key), 'Invalid template variable')
    return replace(key)
  })
}

export function inspectFormat(
  body: unknown,
  fields?: Set<string>,
): asserts body is ConnectorFormatBody {
  check(record(body, ['kind', 'template', 'parts']), 'Invalid POST body')
  if (body.kind === 'text' || body.kind === 'xml') {
    check(
      !('parts' in body) && typeof body.template === 'string',
      'Invalid body template',
    )
    if (body.kind === 'xml')
      check(
        text(body.template) && !/<!(?:DOCTYPE|ENTITY)\b/i.test(body.template),
        'Invalid XML template',
      )
    interpolate(body.template, (key) => {
      fields?.add(key)
      return ''
    })
    return
  }
  check(
    (body.kind === 'urlencoded' || body.kind === 'multipart') &&
      !('template' in body) &&
      Array.isArray(body.parts) &&
      body.parts.length <= 10000,
    'Invalid form body',
  )
  const sources = new Map<string, unknown>()
  for (const entry of body.parts) {
    check(
      record(entry, ['name', 'kind', 'path', 'value']) &&
        text(entry.name) &&
        safe(entry.name) &&
        !/[\r\n\0]/.test(entry.name),
      'Invalid form name',
    )
    if (entry.kind === 'literal') {
      check(
        !('path' in entry) && typeof entry.value === 'string',
        'Invalid form literal',
      )
    } else {
      check(
        (entry.kind === 'field' ||
          (entry.kind === 'file' && body.kind === 'multipart')) &&
          !('value' in entry) &&
          bodyPath(entry.path) &&
          (entry.kind !== 'file' || path(entry.path)),
        'Invalid form field',
      )
      check(
        !sources.has(entry.path) || sources.get(entry.path) === entry.kind,
        'Ambiguous file binding',
      )
      sources.set(entry.path, entry.kind)
      fields?.add(entry.path)
    }
  }
}

export function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function appendFiles(form: FormData, name: string, value: unknown) {
  const files = Array.isArray(value)
    ? value
    : typeof FileList !== 'undefined' && value instanceof FileList
      ? Array.from(value)
      : [value]
  check(files.length > 0, 'Missing multipart file')
  for (const entry of files) {
    const file =
      entry instanceof Blob
        ? entry
        : (entry?.[Symbol.for('formivue.upload.file')] ?? entry?.file)
    check(file instanceof Blob, 'Missing multipart file')
    form.append(name, file)
  }
}

export function resolveFormat(
  body: ConnectorFormatBody,
  read: (key: string) => unknown,
) {
  const values = new Map<string, unknown>()
  function get(key: string) {
    if (!values.has(key)) values.set(key, read(key))
    return values.get(key)
  }
  function stringify(value: unknown) {
    check(scalar(value), 'Expected scalar form value')
    return String(value ?? '')
  }
  if ('template' in body) {
    const result = interpolate(body.template, (key) => {
      const value = stringify(get(key))
      return body.kind === 'xml' ? escapeXml(value) : value
    })
    if (body.kind === 'xml') {
      check(
        /^[\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]*$/u.test(
          result,
        ),
        'Invalid XML characters',
      )
      check(!/<!(?:DOCTYPE|ENTITY)\b/i.test(result), 'Invalid XML template')
      if (typeof DOMParser !== 'undefined') {
        const doc = new DOMParser().parseFromString(result, 'application/xml')
        check(!doc.querySelector('parsererror'), 'Malformed XML body')
      }
    }
    return result
  }
  const form =
    body.kind === 'multipart' ? new FormData() : new URLSearchParams()
  for (const part of body.parts) {
    if (part.kind === 'file') {
      check(form instanceof FormData, 'Invalid file binding')
      appendFiles(form, part.name, get(part.path))
    } else if (part.kind === 'literal') form.append(part.name, part.value)
    else {
      const data = get(part.path)
      for (const value of Array.isArray(data) ? data : [data])
        form.append(part.name, stringify(value))
    }
  }
  return form instanceof URLSearchParams ? form.toString() : form
}
