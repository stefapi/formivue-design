import {
  VariablePicker,
  variablePath,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import { createFormats } from './formatEditor'
import { BodyCode, type LoadMonaco } from './BodyCode'
import { parseBody, printBody } from './bodySource'
import { h, nextTick, shallowReactive, toRaw, type VNode } from 'vue'
import {
  createStructureSession,
  createStructureSource,
  type StructureCommand,
} from '@formivue-design/structure-editor'
import {
  StructureTree,
  type StructurePropertyContext,
} from '@formivue-design/structure-editor/vue'
import {
  connectorBodySessionAdapter,
  asSeed,
  prop,
  itemSlot,
  seed,
  fixed,
  scope,
  type Kind,
  type Value,
  type Row,
  type Context,
} from './bodySession'
import {
  connectorListPaths,
  bodyOperations,
  bodyComparisons,
  type ConnectorJsonBody,
  type ConnectorParameter,
  type RestConnector,
} from '@formivue/connectors'
import type { ConnectorField } from './index'
import { translate } from './headers'

function open(
  body: ConnectorJsonBody,
  context: Context,
  params?: ConnectorParameter[],
) {
  const session = createStructureSession(
    connectorBodySessionAdapter,
    body,
    context,
  )
  if (params)
    session.dispatch({
      type: 'changeType',
      id: session.root.id,
      node: {
        ...seed('object'),
        children: params.map((p) => ({
          slot: prop(p.name),
          ...('field' in p ? seed('field', p.field) : seed('string', p.value)),
        })),
      },
    })
  else session.refresh()
  return {
    session,
    sync: createStructureSource(printBody),
    context,
    view: session.root,
    selected: session.root.id,
    last: body,
    invalid: !session.valid,
    signature: signature(context),
  }
}
function signature(context: Context) {
  return JSON.stringify([
    context.locale,
    context.fields.map((f) => [f.path, f.type]),
  ])
}
type Draft = Omit<ReturnType<typeof open>, 'last'> & {
  last?: ConnectorJsonBody
  source?: string
  error?: string
}
export function createBodyEditor(
  validity: (id: string, valid: boolean) => void,
) {
  const trees = new Map<string, HTMLElement>()
  const drafts = new Map<string, Draft>()
  const formats = new Map<string, ReturnType<typeof createFormats>>()
  const parametersById = new Map<string, ConnectorParameter[]>()
  function prune(items: RestConnector[]) {
    for (const id of formats.keys())
      if (!items.some((c) => c.id === id)) {
        drafts.delete(id)
        formats.delete(id)
        parametersById.delete(id)
      }
  }
  function editor(
    item: RestConnector,
    fields: readonly ConnectorField[],
    locale: string | undefined,
    patch: (change: Partial<RestConnector>) => void,
    loadMonaco?: LoadMonaco,
  ) {
    const t = translate(locale)
    const types: Record<Kind, string> = {
      map: t('Map list', 'Transformer une liste', 'Transformar lista'),
      row: t('Row field', 'Champ de ligne', 'Campo de fila'),
      formula: t('Formula', 'Formule', 'Fórmula'),
      if: t('Condition', 'Condition', 'Condición'),
      object: t('Object', 'Objet', 'Objeto'),
      array: t('Array', 'Tableau', 'Lista'),
      field: t('Field', 'Champ', 'Campo'),
      string: t('Text', 'Texte', 'Texto'),
      number: t('Number', 'Nombre', 'Número'),
      boolean: t('Boolean', 'Booléen', 'Booleano'),
      null: 'null',
    }
    const json = item.body?.kind === 'json'
    if (!item.body) parametersById.set(item.id, item.parameters)
    const params = parametersById.get(item.id) ?? []
    if (!formats.has(item.id)) formats.set(item.id, createFormats())
    const format = formats.get(item.id)!(
      item,
      params,
      fields,
      locale,
      (body, valid) => {
        validity(item.id, valid)
        if (body) patch({ body, parameters: [] })
      },
    )
    const existing = drafts.get(item.id)
    if (
      item.body?.kind === 'json' &&
      (!existing || toRaw(item.body) !== existing.last)
    ) {
      const loaded = shallowReactive(open(toRaw(item.body), { fields, locale }))
      drafts.set(item.id, loaded)
      if (loaded.invalid || existing?.invalid)
        nextTick(() => {
          if (drafts.get(item.id) === loaded) validity(item.id, !loaded.invalid)
        })
    }
    const draft = drafts.get(item.id)
    const fieldPaths = new Set(fields.map((f) => f.path))
    if (draft) {
      draft.context.fields = fields
      draft.context.locale = locale
      const version = signature(draft.context)
      if (draft.signature !== version) {
        draft.signature = version
        const invalidBefore = draft.invalid
        if (draft.source === undefined) {
          draft.session.refresh()
          draft.view = draft.session.root
          draft.invalid = !draft.session.valid
        } else {
          try {
            parseSource(draft.source)
            draft.error = undefined
            draft.invalid = false
          } catch (error) {
            draft.error = (error as Error).message
            draft.invalid = true
          }
        }
        if (json && invalidBefore !== draft.invalid)
          nextTick(() => {
            if (
              drafts.get(item.id) !== draft ||
              draft.last !== toRaw(item.body)
            )
              return
            if (draft.invalid) validity(item.id, false)
            else if (draft.source !== undefined) editSource(draft, draft.source)
            else commit(draft)
          })
      }
    }
    function commit(state: Draft, starting = false) {
      state.invalid = !state.session.valid
      validity(item.id, !state.invalid)
      if (state.invalid && !starting) return
      state.last = state.session.document
      if (!starting && state.sync.last !== undefined)
        state.sync.write(state.last)
      patch({ body: state.last, parameters: [] })
    }
    function parameters(method: RestConnector['method']) {
      if (draft) draft.last = undefined
      validity(item.id, true)
      patch({
        method,
        body: undefined,
        parameters: params,
      })
    }
    function switchMode(code: boolean) {
      const state: Draft =
        draft ??
        shallowReactive(
          open(
            { kind: 'json', value: { kind: 'object', properties: {} } },
            { fields, locale },
            params,
          ),
        )
      if (!json) {
        drafts.set(item.id, state)
        if (state.source !== undefined) {
          editSource(state, state.source, true)
        } else commit(state, true)
      }
      // Never replace an incomplete draft with the last published value.
      if (state.invalid) return
      if (code && state.source === undefined)
        state.source = state.sync.last ?? state.sync.write(state.last!)
      if (!code) state.source = undefined
    }
    function parseSource(source: string) {
      const body = parseBody(source, fieldPaths, locale)
      for (const path of connectorListPaths(body)) {
        const field = fields.find((f) => f.path === path)
        if (field?.type && field.type !== 'array')
          throw new Error(
            t('Expected a list', 'Liste attendue', 'Se esperaba una lista') +
              ' · ' +
              path,
          )
      }
      return body
    }
    function editSource(state: Draft, source: string, starting = false) {
      state.source = source
      const result = state.sync.read(source, parseSource)
      if (!result.ok) {
        state.error = (result.error as Error).message
        state.invalid = true
        validity(item.id, false)
        if (starting) {
          state.last = state.session.document
          patch({ body: state.last, parameters: [] })
        }
        return
      }
      state.error = undefined
      state.invalid = false
      const body = result.value
      state.session.replace(body)
      state.view = state.session.root
      state.last = body
      validity(item.id, true)
      patch({ body, parameters: [] })
    }
    const code = draft?.source !== undefined
    const modes = h('div', { class: 'fv-body-modes' }, [
      h(
        'button',
        {
          type: 'button',
          'aria-pressed': !item.body,
          onClick: () => item.body && parameters('POST'),
        },
        t('Parameters', 'Paramètres', 'Parámetros'),
      ),
      ...[false, true].map((free) =>
        h(
          'button',
          {
            type: 'button',
            'aria-pressed': json && code === free,
            disabled: json && !!draft?.invalid && code !== free,
            onClick: () => switchMode(free),
          },
          free
            ? t('JSON source', 'JSON libre', 'JSON libre')
            : t('Visual JSON', 'JSON visuel', 'JSON visual'),
        ),
      ),
      format.select,
    ])
    if (format.tree)
      return { modes, parameters, tree: format.tree, invalid: format.invalid }
    if (!item.body || !draft)
      return { modes, parameters, tree: null, invalid: false }
    if (draft.source !== undefined)
      return {
        modes,
        parameters,
        invalid: draft.invalid,
        tree: h(BodyCode, {
          key: item.id,
          fields,
          locale,
          loadMonaco,
          source: draft.source,
          error: draft.error,
          restore: draft.sync.last ?? printBody(draft.session.document),
          onEdit: (source: string) => editSource(draft, source),
          onFormat: () => {
            draft.source = draft.sync.write(draft.last!)
          },
        }),
      }
    const state = draft
    const session = state.session
    const current = state.view
    const rows = new Map<string, { row: Row; ancestors: Row[] }>()
    function index(row: Row, ancestors: Row[]) {
      rows.set(row.id, { row, ancestors })
      for (const child of row.children) index(child, [...ancestors, row])
    }
    index(session.draft, [])
    function send(command: StructureCommand<Value>) {
      const result = session.dispatch(command)
      if (result.status !== 'rejected') {
        state.view = session.root
        commit(state)
      }
      return result
    }
    function controls({ node, field, can }: StructurePropertyContext) {
      const found = rows.get(node.id)
      if (!found) return []
      const { row: r, ancestors } = found
      const { kind, input } = r.value
      const id = r.id
      const { canOmit, rowDepth, source } = scope(r, ancestors)
      const listSource = r.slot.kind === 'fixed' && r.slot.name === 'source'
      const relative =
        source?.value.kind === 'field'
          ? (fields.find((f) => f.path === source.value.input)?.rowPaths ?? [])
          : []
      const set = (input: string) =>
        send({ type: 'edit', id, value: { kind, input } })
      const button = (label: string, click: () => void) =>
        h(
          'button',
          { type: 'button', 'aria-label': label, onClick: click },
          label,
        )
      const text = (
        key: string,
        label: string,
        value: string,
        set: (next: string) => void,
        type = 'text',
      ) =>
        h('label', [
          label,
          h(/[\r\n]/.test(value) ? 'textarea' : 'input', {
            ...field(key),
            type,
            'aria-label': label,
            value,
            onInput: (e: Event) => set((e.target as HTMLInputElement).value),
          }),
        ])
      const select = (
        key: string,
        label: string,
        value: string,
        choices: string[][],
        set: (next: string) => void,
        disabled = false,
      ) =>
        h('label', [
          label,
          h(
            'select',
            {
              ...field(key),
              'aria-label': label,
              value,
              disabled,
              onChange: (e: Event) =>
                set((e.target as HTMLSelectElement).value),
            },
            choices.map(([v, name]) =>
              h('option', { value: v, selected: v === value }, name),
            ),
          ),
        ])
      function changeType(next: Kind) {
        if (next === kind) return
        let child = seed(
          next,
          next === 'number' ? '0' : next === 'boolean' ? 'false' : '',
        )
        if (next === 'if')
          child = {
            ...seed('if', 'eq'),
            children: [
              fixed('left', seed('field')),
              fixed('right', seed('boolean', 'true')),
              fixed('then', asSeed(r)),
              ...(canOmit ? [] : [fixed('else', seed('null'))]),
            ],
          }
        else if (next === 'map') {
          const list =
            fields.find((f) => f.type === 'array' && f.path === input) ??
            fields.find((f) => f.type === 'array')
          child = {
            ...child,
            children: [
              fixed('source', seed('field', list?.path)),
              fixed('template', seed('object')),
            ],
          }
        } else if (next === 'formula')
          child = {
            ...seed('formula', 'add'),
            children: [
              fixed('left', seed('number', '0')),
              fixed('right', seed('number', '0')),
            ],
          }
        else if (
          (kind === 'array' || kind === 'object') &&
          (next === 'array' || next === 'object')
        ) {
          child = {
            ...child,
            children: r.children.map((c, i) => ({
              ...asSeed(c),
              slot: next === 'array' ? itemSlot(i) : prop('key' + (i + 1)),
            })),
          }
        }
        send({ type: 'changeType', id, node: child })
      }
      function add(child: Kind) {
        const names = new Set(
          r.children.map((c) =>
            c.slot.kind === 'property' ? c.slot.name : '',
          ),
        )
        let name = 'key',
          n = 2
        while (names.has(name)) name = 'key' + n++
        const result = send({
          type: 'add',
          id,
          slot: kind === 'array' ? itemSlot(r.children.length) : prop(name),
          node: seed(child),
        })
        if (result.status !== 'rejected') {
          state.selected = result.id
          nextTick(() => {
            const control = trees
              .get(item.id)
              ?.querySelector<HTMLInputElement>(
                '.fv-structure-properties input',
              )
            control?.focus()
            control?.select()
          })
        }
      }
      const value = t('Value', 'Valeur', 'Valor')
      const available = Object.entries(types).filter(
        ([k]) =>
          (k !== 'row' || rowDepth || kind === 'row') &&
          (!listSource || k === 'field' || k === 'row'),
      )
      const inputs: VNode[] = []
      if (r.slot.kind === 'property' && can('rename'))
        inputs.push(
          text(
            'name',
            t('Property', 'Propriété', 'Propiedad'),
            r.slot.name,
            (name) => send({ type: 'rename', id, name }),
          ),
        )
      inputs.push(
        select(
          'type',
          t('Type', 'Type', 'Tipo'),
          kind,
          available,
          (v) => changeType(v as Kind),
          !can('changeType'),
        ),
      )
      if (kind === 'formula' || kind === 'if') {
        const symbols = {
          add: '+',
          subtract: '−',
          multiply: '×',
          divide: '÷',
          eq: '=',
          ne: '≠',
          gt: '>',
          lt: '<',
          gte: '≥',
          lte: '≤',
        }
        inputs.push(
          select(
            'value',
            t('Operator', 'Opérateur', 'Operador'),
            input,
            (kind === 'formula' ? bodyOperations : bodyComparisons).map(
              (op) => [op, symbols[op]],
            ),
            set,
          ),
        )
      } else if (kind === 'row') {
        const whole = t('Whole row', 'Ligne entière', 'Fila completa')
        inputs.push(
          relative.length
            ? h('div', [
                types.row,
                h(VariablePicker, {
                  ...field('value'),
                  locale,
                  label: types.row,
                  current: { scope: 'row', path: input },
                  sources: [
                    { scope: 'row', path: '', label: whole },
                    ...relative
                      .filter(Boolean)
                      .map((path) => ({ scope: 'row' as const, path })),
                  ],
                  onSelect: ({ path }: VariableSource) => set(path),
                }),
              ])
            : h('label', { class: 'fv-body-relative' }, [
                types.row,
                h('input', {
                  ...field('value'),
                  'aria-label': types.row,
                  placeholder: whole,
                  value: input,
                  onInput: (e: Event) =>
                    set((e.target as HTMLInputElement).value),
                }),
              ]),
        )
      } else if (kind === 'field') {
        const choices = fields.filter(
          (f) => !listSource || !f.type || f.type === 'array',
        )
        const reference = (key: string): VariableSource => {
          if (key.startsWith('$context.'))
            return { scope: 'context', path: key.slice(9) }
          if (key.startsWith('$steps.'))
            return { scope: 'steps', path: key.slice(7) }
          return { scope: 'field', path: key }
        }
        const label = choices.some((f) => f.path.startsWith('$'))
          ? t(
              'Field or workflow variable',
              'Champ ou variable du circuit',
              'Campo o variable del flujo',
            )
          : t('Form field', 'Champ du formulaire', 'Campo del formulario')
        inputs.push(
          h('div', [
            label,
            h(VariablePicker, {
              ...field('value'),
              locale,
              label,
              current: input ? reference(input) : undefined,
              sources: choices.map((f) => ({
                ...reference(f.path),
                type: f.type,
                label: f.label,
              })),
              onSelect: (source: VariableSource) => set(variablePath(source)),
            }),
          ]),
        )
      } else if (kind === 'boolean')
        inputs.push(
          select(
            'value',
            value,
            input,
            [
              ['true', 'true'],
              ['false', 'false'],
            ],
            set,
          ),
        )
      else if (kind === 'number' || kind === 'string')
        inputs.push(
          text(
            'value',
            value,
            input,
            set,
            kind === 'number' ? 'number' : 'text',
          ),
        )
      if ((kind === 'array' || kind === 'object') && can('add'))
        inputs.push(
          h('div', { class: 'fv-body-add' }, [
            button(
              kind === 'object'
                ? t('Add property', 'Ajouter une propriété', 'Añadir propiedad')
                : t('Add item', 'Ajouter un élément', 'Añadir elemento'),
              () => add('string'),
            ),
            button(types.object, () => add('object')),
            button(types.array, () => add('array')),
          ]),
        )
      if (kind === 'if' && canOmit) {
        const fallback = r.children[3]
        inputs.push(
          fallback
            ? button(
                t('Omit if false', 'Omettre si faux', 'Omitir si es falso'),
                () => send({ type: 'remove', id: fallback.id }),
              )
            : button(
                t(
                  'Add fallback',
                  'Ajouter une alternative',
                  'Añadir alternativa',
                ),
                () =>
                  send({
                    type: 'add',
                    id,
                    node: seed('null'),
                    slot: { kind: 'fixed', name: 'else', optional: true },
                  }),
              ),
        )
      }
      return inputs
    }
    return {
      modes,
      parameters,
      invalid: state.invalid,
      tree: h(
        'div',
        {
          class: 'fv-body-tree',
          ref: (el) => {
            if (el) trees.set(item.id, el as HTMLElement)
            else trees.delete(item.id)
          },
        },
        [
          h(
            StructureTree,
            {
              key: item.id,
              root: current,
              locale,
              label: t('JSON body', 'Corps JSON', 'Cuerpo JSON'),
              dispatch: send,
              selectedId: state.selected,
              'onUpdate:selectedId': (id: string) => (state.selected = id),
            },
            { properties: controls },
          ),
        ],
      ),
    }
  }
  return { editor, prune }
}
