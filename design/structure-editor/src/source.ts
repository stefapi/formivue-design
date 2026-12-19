import { visit } from 'jsonc-parser'

export function sourceMessage(locale?: string) {
  return (en: string, fr: string, es: string) =>
    locale?.startsWith('fr') ? fr : locale?.startsWith('es') ? es : en
}

type Fail = (message: string) => never
export interface StructureJsonOptions {
  locale?: string
  maxDepth?: number
  maxNodes?: number
  property?: (name: string, fail: Fail) => void
  literal?: (value: unknown, fail: Fail) => void
}

// Compare decimal values, allowing alternate exponents and trailing zeroes.
function decimal(token: string) {
  const [base, exp] = token.replace(/^-/, '').toLowerCase().split('e')
  const [integer, fraction = ''] = base.split('.')
  const digits = (integer + fraction).replace(/^0+/, '')
  if (!digits) return '0'
  const significant = digits.replace(/0+$/, '')
  return (
    significant +
    'e' +
    (Number(exp ?? 0) - fraction.length + digits.length - significant.length)
  )
}

export function parseStructureJson(
  source: string,
  options: StructureJsonOptions = {},
): unknown {
  const t = sourceMessage(options.locale)
  const stack: Set<string>[] = []
  let count = 0
  const fail = (message: string, line: number, col: number): never => {
    throw new Error(`${line + 1}:${col + 1} · ${message}`)
  }
  const syntax = t('Invalid JSON', 'JSON invalide', 'JSON no válido')
  function node(line: number, col: number) {
    if (
      stack.length > (options.maxDepth ?? 512) ||
      ++count > (options.maxNodes ?? Infinity)
    )
      fail(
        t('JSON too complex', 'JSON trop complexe', 'JSON demasiado complejo'),
        line,
        col,
      )
  }
  function begin(_offset: number, _length: number, line: number, col: number) {
    node(line, col)
    stack.push(new Set())
  }
  const end = () => {
    stack.pop()
  }
  // Inspect tokens before JSON.parse can silently collapse duplicates or round numbers.
  visit(
    source,
    {
      onObjectBegin: begin,
      onArrayBegin: begin,
      onObjectEnd: end,
      onArrayEnd: end,
      onObjectProperty(name, _offset, _length, line, col) {
        const names = stack[stack.length - 1]
        options.property?.(name, (message) => fail(message, line, col))
        if (names.has(name))
          fail(
            t(
              'Duplicate property',
              'Propriété en double',
              'Propiedad duplicada',
            ) +
              ' · ' +
              name,
            line,
            col,
          )
        names.add(name)
      },
      onLiteralValue(value, offset, length, line, col) {
        node(line, col)
        if (
          typeof value === 'number' &&
          (!Number.isFinite(value) ||
            decimal(source.slice(offset, offset + length)) !==
              decimal(String(value)))
        )
          fail(
            t(
              'Number would lose precision',
              'Perte de précision du nombre',
              'Pérdida de precisión numérica',
            ),
            line,
            col,
          )
        options.literal?.(value, (message) => fail(message, line, col))
      },
      onError: (_error, _offset, _length, line, col) => fail(syntax, line, col),
    },
    { disallowComments: true, allowTrailingComma: false },
  )
  return JSON.parse(source)
}

// Keep the exact accepted text (including indentation) independently of a partial edit.
export function createStructureSource<T>(
  print: (document: T) => string = (value) => JSON.stringify(value, null, 2),
) {
  let last: string | undefined
  return {
    get last() {
      return last
    },
    write(document: T) {
      last = print(document)
      return last
    },
    read(source: string, parse: (text: string) => T) {
      try {
        const value = parse(source)
        last = source
        return { ok: true as const, value, error: undefined }
      } catch (error) {
        return { ok: false as const, value: undefined, error }
      }
    },
  }
}
