import {
  parseActionLibrary,
  checkActionCalls,
  type GlobalAction,
  parseActionDocument,
  ActionDocumentError,
} from '@formivue/actions'
import { validateUiTranslations, type UiTextIndex } from './document-i18n'
import type { ITreeNode } from '@formivue-design/core'
import {
  DocumentValidationError,
  compileDeclarativeReactions,
  readDocumentI18n,
  isJsonObject,
  jsonPointer,
  pointerSegments,
  type JsonObject,
} from '@formivue/json-schema'
import { inlineBinding } from './document-migration'
import type { UiDocument } from './documents'

export interface DocumentTrustOptions {
  /** Allow executable rendering metadata from a source explicitly trusted by the application. */
  trusted?: boolean
}

const expression = /^\s*\{\{[\s\S]*\}\}\s*$/u
const unsafeKey =
  /^(?:__proto__|constructor|prototype|innerhtml|outerhtml|srcdoc|template|x-reactions|x-linkages)$|^__v_|^on(?!eOf$)|^[@.^]/iu
const targets = new Set(['x-component', 'x-decorator', 'tag', 'as', 'is'])
const textModes = new Set([
  'normal',
  'div',
  'span',
  'p',
  'strong',
  'em',
  'small',
  'label',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
])
const htmlTags = new Set([
  ...textModes,
  'form',
  'section',
  'article',
  'aside',
  'main',
  'header',
  'footer',
  'fieldset',
  'legend',
])
const presentationAttrs =
  /^(?:id|class|style|title|role|lang|dir|tabindex|hidden|aria-[\w-]+|data-[\w-]+)$/iu
const layoutProps = /^(?:layout|label-?align|label-?width|size)$/iu
const restrictedComponentAttrs =
  /^(?:action|form|formaction|formenctype|formmethod|formnovalidate|formtarget|ref|reffor|refkey)$/iu
const activeTags =
  /^(?:script|style|iframe|frame|frameset|object|embed|applet|link|meta|base|svg|math)$/iu
const urlAttributes = /^(?:action|formaction|href|src|xlink:href)$/iu
const unsafeUrl = /^(?:javascript|vbscript|data):/iu
const schemaMaps = new Set([
  'properties',
  'patternProperties',
  '$defs',
  'definitions',
  'dependentSchemas',
])
const nestedSchemas = new Set([
  'items',
  'prefixItems',
  'additionalItems',
  'additionalProperties',
  'contains',
  'not',
  'if',
  'then',
  'else',
  'allOf',
  'anyOf',
  'oneOf',
])

function filterRenderProps(props: JsonObject, component: unknown) {
  return Object.fromEntries(
    Object.entries(props).filter(([key, value]) => {
      if (component === 'FormLayout') {
        return (
          key === 'x-action-library' ||
          presentationAttrs.test(key) ||
          layoutProps.test(key) ||
          (key === 'tag' &&
            (value == null ||
              (typeof value === 'string' &&
                value !== 'normal' &&
                htmlTags.has(value))))
        )
      }
      if (typeof component === 'string' && htmlTags.has(component))
        return presentationAttrs.test(key)
      return !restrictedComponentAttrs.test(key.replace(/[-_]/gu, ''))
    }),
  )
}

export function filterDocumentFormProps(
  props: JsonObject,
  { trusted }: DocumentTrustOptions = {},
) {
  return trusted === true ? props : filterRenderProps(props, 'FormLayout')
}

function filterSchema(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(filterSchema)
  if (!isJsonObject(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => {
      if (key === 'x-component-props' || key === 'x-decorator-props') {
        const target =
          key === 'x-component-props' ? 'x-component' : 'x-decorator'
        if (isJsonObject(child))
          return [key, filterRenderProps(child, value[target])]
      }
      if (schemaMaps.has(key) && isJsonObject(child))
        return [
          key,
          Object.fromEntries(
            Object.entries(child).map(([name, schema]) => [
              name,
              filterSchema(schema),
            ]),
          ),
        ]
      return [key, nestedSchemas.has(key) ? filterSchema(child) : child]
    }),
  )
}

export function filterDocumentSchema<S>(
  schema: S,
  { trusted }: DocumentTrustOptions = {},
): S {
  return trusted === true ? schema : (filterSchema(schema) as S)
}

export function rejectUntrustedRendering(
  path: readonly (string | number)[],
): never {
  throw new DocumentValidationError([
    {
      path: jsonPointer(path),
      code: 'untrusted_rendering',
      message: 'This rendering setting requires explicitly trusted content.',
    },
  ])
}

function safeComponent(value: unknown) {
  return (
    typeof value === 'string' &&
    (htmlTags.has(value) ||
      (!activeTags.test(value) &&
        /^[A-Z][\w]*(?:\.[A-Za-z][\w]*)*$/u.test(value) &&
        value.split('.').every((part) => !unsafeKey.test(part))))
  )
}

function isReadBinding(value: string) {
  const pointer = inlineBinding(value)
  return (
    pointer !== undefined &&
    pointerSegments(pointer).every(
      (key) =>
        !!key &&
        !/[.[\]*,]/u.test(key) &&
        !/^(?:__proto__|constructor|prototype)$/u.test(key),
    )
  )
}

function hasUnsafeProtocol(value: string) {
  try {
    return unsafeUrl.test(new URL(value, 'https://formivue.invalid').protocol)
  } catch {
    return false
  }
}

export function assertSafeRenderMetadata(
  source: unknown,
  path: readonly (string | number)[],
  legacyBindings = false,
  schema = false,
) {
  const visited = new WeakSet<object>()
  function visit(
    value: unknown,
    at: readonly (string | number)[],
    isSchema: boolean,
  ) {
    if (typeof value === 'string' && expression.test(value)) {
      if (!legacyBindings || !isReadBinding(value)) rejectUntrustedRendering(at)
      return
    }
    if (typeof value === 'function') rejectUntrustedRendering(at)
    if (!value || typeof value !== 'object' || visited.has(value)) return
    visited.add(value)
    for (const [key, child] of Object.entries(value)) {
      const location = [...at, key]
      const name = key.toLowerCase()
      if (
        key === 'x-action-library' &&
        at === path &&
        (path[path.length - 1] === 'form' ||
          (path[path.length - 1] === 'props' && !schema))
      ) {
        checkActions(child, location, true)
        continue
      }
      if (
        key === 'x-actions' &&
        (isSchema || (at === path && path[path.length - 1] === 'field'))
      ) {
        checkActions(child, location)
        continue
      }
      if (name === 'x-actions' || name === 'x-action-library')
        rejectUntrustedRendering(location)
      if (key === 'x-declarative-reactions') {
        try {
          compileDeclarativeReactions(child)
        } catch {
          rejectUntrustedRendering(location)
        }
        continue
      }
      if (unsafeKey.test(key)) rejectUntrustedRendering(location)
      if (
        targets.has(name) &&
        child !== null &&
        child !== undefined &&
        child !== ''
      ) {
        const safe = name.startsWith('x-')
          ? safeComponent(child)
          : typeof child === 'string' && htmlTags.has(child)
        if (!safe) rejectUntrustedRendering(location)
      }
      if (
        urlAttributes.test(key) &&
        typeof child === 'string' &&
        hasUnsafeProtocol(child)
      )
        rejectUntrustedRendering(location)
      if (isSchema && schemaMaps.has(key) && isJsonObject(child)) {
        for (const [field, nested] of Object.entries(child)) {
          if (/^(?:__proto__|constructor|prototype)$/u.test(field))
            rejectUntrustedRendering([...location, field])
          visit(nested, [...location, field], true)
        }
      } else {
        visit(
          child,
          location,
          isSchema && (Array.isArray(value) || nestedSchemas.has(key)),
        )
      }
    }
  }
  visit(source, path, schema)
}

function checkActionPlacement(
  value: unknown,
  path: readonly (string | number)[],
  slot: 'form' | 'field' | 'props',
) {
  if (!isJsonObject(value)) return
  for (const key of ['x-actions', 'x-action-library']) {
    if (!(key in value)) continue
    if (slot === (key === 'x-actions' ? 'field' : 'form')) continue
    throw new DocumentValidationError([
      {
        code: 'invalid_actions',
        severity: 'error',
        path: jsonPointer([...path, key]),
        message: 'Action metadata is not allowed at this location',
      },
    ])
  }
}

// Trust permits executable metadata, never an unknown declarative format.
function checkActions(
  value: unknown,
  path: readonly (string | number)[],
  library = false,
  globals?: readonly GlobalAction[],
) {
  try {
    if (library) parseActionLibrary(value)
    else {
      const doc = parseActionDocument(value)
      if (globals) checkActionCalls(doc, globals)
    }
  } catch (error) {
    if (!(error instanceof ActionDocumentError)) throw error
    throw new DocumentValidationError([
      {
        code: 'invalid_actions',
        severity: 'error',
        path: jsonPointer(path) + error.path,
        message: error.message,
      },
    ])
  }
}

function checkDeclarativeMetadata(
  field: unknown,
  path: readonly (string | number)[],
) {
  if (isJsonObject(field) && 'x-action-library' in field)
    checkActions(field['x-action-library'], [...path, 'x-action-library'], true)
  if (isJsonObject(field) && 'x-actions' in field)
    checkActions(field['x-actions'], [...path, 'x-actions'])
  const key = 'x-declarative-reactions'
  if (!isJsonObject(field) || !(key in field)) return
  try {
    compileDeclarativeReactions(field[key])
  } catch {
    throw new DocumentValidationError([
      {
        code: 'invalid_declarative_reactions',
        severity: 'error',
        path: jsonPointer([...path, key].map(String)),
        message: 'Expected a valid version 1 reaction document',
      },
    ])
  }
}

export function assertSafeDocumentUi(
  ui: UiDocument,
  options: DocumentTrustOptions = {},
) {
  indexDocumentUi(ui, options, false)
}

export function indexDocumentUi(
  ui: UiDocument,
  { trusted }: DocumentTrustOptions = {},
  complete = true,
) {
  const index: UiTextIndex = new WeakMap()
  if (!isJsonObject(ui)) return index
  checkActionPlacement(ui.form, ['ui', 'form'], 'form')
  if (ui.i18n !== undefined) readDocumentI18n(ui.i18n)
  if (trusted !== true) assertSafeRenderMetadata(ui.form, ['ui', 'form'])
  else checkDeclarativeMetadata(ui.form, ['ui', 'form'])
  const globals =
    complete && ui.form?.['x-action-library'] !== undefined
      ? parseActionLibrary(ui.form['x-action-library']).actions
      : []
  function nodeAt(node: unknown, path: readonly (string | number)[]) {
    if (!isJsonObject(node)) return
    checkActionPlacement(node.field, [...path, 'field'], 'field')
    checkActionPlacement(node.props, [...path, 'props'], 'props')
    validateUiTranslations(index, node, path)
    if (trusted === true)
      checkDeclarativeMetadata(node.field, [...path, 'field'])
    else {
      if (node.component !== undefined && !safeComponent(node.component))
        rejectUntrustedRendering([...path, 'component'])
      assertSafeRenderMetadata(node.field, [...path, 'field'])
      assertSafeRenderMetadata(node.props, [...path, 'props'], true)
      assertSafeRenderMetadata(node.options, [...path, 'options'])
      if (
        isJsonObject(node.props) &&
        node.component === 'Text' &&
        typeof node.props.mode === 'string' &&
        !textModes.has(node.props.mode)
      )
        rejectUntrustedRendering([...path, 'props', 'mode'])
      if (isJsonObject(node.bindings)) {
        for (const key of Object.keys(node.bindings))
          if (
            unsafeKey.test(key) ||
            targets.has(key.toLowerCase()) ||
            (urlAttributes.test(key) &&
              !(
                (node.component === 'HoverCard' && key === 'href') ||
                (node.component === 'Avatar' && key === 'src')
              )) ||
            (node.component === 'Text' && key === 'mode')
          )
            rejectUntrustedRendering([...path, 'bindings', key])
      }
    }
    if (
      complete &&
      isJsonObject(node.field) &&
      node.field['x-actions'] !== undefined
    )
      checkActions(
        node.field['x-actions'],
        [...path, 'field', 'x-actions'],
        false,
        globals,
      )
    if (Array.isArray(node.children))
      node.children.forEach((child, index) =>
        nodeAt(child, [...path, 'children', index]),
      )
    if (node.item) nodeAt(node.item, [...path, 'item'])
  }
  if (Array.isArray(ui.nodes))
    ui.nodes.forEach((node, i) => nodeAt(node, ['ui', 'nodes', i]))
  return index
}

export function assertSafeDocumentCanvas(
  canvas: unknown,
  { trusted }: DocumentTrustOptions = {},
  formName = 'Form',
) {
  let globals: GlobalAction[] = []
  function nodeAt(node: unknown, path: readonly (string | number)[]) {
    if (!isJsonObject(node)) return
    checkActionPlacement(
      node.props,
      [...path, 'props'],
      node === canvas && node.componentName === formName ? 'form' : 'field',
    )
    if (trusted === true)
      checkDeclarativeMetadata(node.props, [...path, 'props'])
    else {
      assertSafeRenderMetadata(
        node.props,
        [...path, 'props'],
        node.componentName !== formName,
        node.componentName !== formName,
      )
      if (isJsonObject(node.props) && node.props['x-component'] === 'Text') {
        const props = node.props['x-component-props']
        if (
          isJsonObject(props) &&
          props.mode !== undefined &&
          (typeof props.mode !== 'string' || !textModes.has(props.mode))
        )
          rejectUntrustedRendering([
            ...path,
            'props',
            'x-component-props',
            'mode',
          ])
      }
    }
    if (isJsonObject(node.props)) {
      if (node === canvas && node.props['x-action-library'] !== undefined)
        globals = parseActionLibrary(node.props['x-action-library']).actions
      if (node.props['x-actions'] !== undefined)
        checkActions(
          node.props['x-actions'],
          [...path, 'props', 'x-actions'],
          false,
          globals,
        )
    }
    if (Array.isArray(node.children))
      node.children.forEach((child, index) =>
        nodeAt(child, [...path, 'children', index]),
      )
  }
  nodeAt(canvas, ['canvas'])
}

export function filterDocumentCanvas(
  canvas: ITreeNode,
  options: DocumentTrustOptions = {},
  formName = 'Form',
): ITreeNode {
  assertSafeDocumentCanvas(canvas, options, formName)
  if (options.trusted === true) return canvas
  function filterNode(node: ITreeNode): ITreeNode {
    return {
      ...node,
      ...(isJsonObject(node.props)
        ? {
            props:
              node.componentName === formName
                ? {
                    ...filterDocumentFormProps(node.props),
                    ...Object.fromEntries(
                      Object.entries(node.props).filter(
                        ([key]) => key === 'i18n' || key === 'x-i18n',
                      ),
                    ),
                  }
                : filterDocumentSchema(
                    filterRenderProps(node.props, node.componentName),
                  ),
          }
        : {}),
      ...(node.children ? { children: node.children.map(filterNode) } : {}),
    }
  }
  return filterNode(canvas)
}

export function assertSafeLegacySchema(
  formivue: unknown,
  { trusted }: DocumentTrustOptions = {},
) {
  if (!isJsonObject(formivue)) return
  checkActionPlacement(formivue.form, ['form'], 'form')
  if (trusted === true) checkDeclarativeMetadata(formivue.form, ['form'])
  else {
    assertSafeRenderMetadata(formivue.form, ['form'])
    assertSafeRenderMetadata(formivue.schema, ['schema'], true, true)
  }
  // Check schema fragments that may never be materialized as canvas nodes.
  const source = isJsonObject(formivue.form)
    ? formivue.form['x-action-library']
    : undefined
  const globals = source === undefined ? [] : parseActionLibrary(source).actions
  const seen = new WeakSet<object>()
  function visit(value: unknown, path: readonly (string | number)[]) {
    if (!value || typeof value !== 'object' || seen.has(value)) return
    seen.add(value)
    if (Array.isArray(value)) {
      value.forEach((v, i) => visit(v, [...path, i]))
      return
    }
    if (!isJsonObject(value)) return
    checkActionPlacement(value, path, path.length === 1 ? 'props' : 'field')
    if ('x-actions' in value)
      checkActions(value['x-actions'], [...path, 'x-actions'], false, globals)
    for (const [key, child] of Object.entries(value)) {
      if (nestedSchemas.has(key)) visit(child, [...path, key])
      else if (schemaMaps.has(key) && isJsonObject(child))
        for (const [name, node] of Object.entries(child))
          visit(node, [...path, key, name])
      else if (key === 'x-component-props' || key === 'x-decorator-props')
        checkActionPlacement(child, [...path, key], 'props')
    }
  }
  visit(formivue.schema, ['schema'])
}
