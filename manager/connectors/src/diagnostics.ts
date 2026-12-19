import { escapeXml } from './formats'
import type { ConnectorRequest } from './index'

export interface ConnectorPreview {
  method: ConnectorRequest['method']
  url: string
  headers: Record<string, string>
  body?: string
  missingSecrets: string[]
}

export interface ConnectorInspection {
  request: ConnectorPreview
  durationMs?: number
  status?: number
  data?: unknown
  error?: 'secrets' | 'network' | 'http' | 'json'
}

const mask = '••••'
const sensitive =
  /^(?:auth|key|pwd)$|authorization|api[-_]?key|token|secret|passw(or)?d|subscription[-_]?key|cookie|credential|private[-_]?key/i

// Only sanitized copies reach the inspector, including names used by mapping suggestions.
export function createRedactor(secrets: string[]) {
  const values = new Set<string>()
  for (const secret of secrets.flatMap((s) => [s, s.trim()])) {
    if (!secret) continue
    values.add(JSON.stringify(secret).slice(1, -1))
    values.add(secret)
    values.add(escapeXml(secret))
    values.add(encodeURIComponent(secret))
    values.add(new URLSearchParams({ v: secret }).toString().slice(2))
  }
  const patterns = [...values].sort((a, b) => b.length - a.length)
  function redact(text: string) {
    for (const pattern of patterns) text = text.replaceAll(pattern, mask)
    return text
  }
  function json(value: unknown, depth = 0): unknown {
    if (depth > 100) return mask
    if (Array.isArray(value)) return value.map((v) => json(v, depth + 1))
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, v]) => [
          redact(key),
          sensitive.test(key) ? mask : json(v, depth + 1),
        ]),
      )
    }
    if (typeof value === 'string') return redact(value)
    return values.has(String(value)) ? mask : value
  }
  function url(raw: string) {
    const [base, query] = raw.split('?')
    if (!query) return redact(base)
    const params = new URLSearchParams(query)
    return (
      redact(base) +
      '?' +
      [...params]
        .map(([key, value]) => {
          const pair = new URLSearchParams([
            [redact(key), sensitive.test(key) ? mask : redact(value)],
          ])
          return pair.toString().replaceAll(encodeURIComponent(mask), mask)
        })
        .join('&')
    )
  }
  return { json, url, redact, mask }
}
