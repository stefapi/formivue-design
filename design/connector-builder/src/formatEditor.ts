import { h, shallowReactive, toRaw } from 'vue'
import {
  bodyMime,
  connectorInputPaths,
  type ConnectorFormatBody,
  type ConnectorPart,
  type ConnectorParameter,
  type RestConnector,
} from '@formivue/connectors'
import {
  createStructureSession,
  type StructureCommand,
} from '@formivue-design/structure-editor'
import {
  StructureTree,
  type StructurePropertyContext,
} from '@formivue-design/structure-editor/vue'
import { formDataSessionAdapter } from './structure'
import type { ConnectorField } from './index'
import { translate } from './headers'

type Kind = ConnectorFormatBody['kind']
function accepts(field: ConnectorField, file: boolean, list: boolean) {
  if (file && field.path.startsWith('$')) return false
  if (!field.type) return true
  if (file) return field.type === 'file' || field.type === 'array'
  return (
    field.type !== 'object' &&
    field.type !== 'file' &&
    (list || field.type !== 'array')
  )
}

export function formatError(
  body: ConnectorFormatBody,
  fields: readonly ConnectorField[],
  locale?: string,
) {
  const t = translate(locale)
  try {
    const paths = connectorInputPaths({ parameters: [], body })
    for (const path of paths) {
      const file =
        'parts' in body &&
        body.parts.some((p) => p.kind === 'file' && p.path === path)
      if (
        !fields.some(
          (f) => f.path === path && accepts(f, file, 'parts' in body),
        )
      )
        return (
          t('Check the field', 'Vérifiez le champ', 'Comprueba el campo') +
          ' · ' +
          path
        )
    }
    if (
      body.kind === 'xml' &&
      typeof DOMParser !== 'undefined' &&
      new DOMParser()
        .parseFromString(body.template, 'application/xml')
        .querySelector('parsererror')
    )
      return t('Malformed XML', 'XML mal formé', 'XML incorrecto')
  } catch {
    return 'template' in body
      ? t(
          'Check the template and variables.',
          'Vérifiez le modèle et les variables.',
          'Comprueba la plantilla y las variables.',
        )
      : t(
          'Check the names and field bindings.',
          'Vérifiez les noms et les liaisons.',
          'Comprueba los nombres y los campos.',
        )
  }
  return ''
}

function initial(
  kind: Kind,
  params: ConnectorParameter[],
): ConnectorFormatBody {
  if (kind === 'text' || kind === 'xml')
    return { kind, template: kind === 'xml' ? '<request>\n  \n</request>' : '' }
  return {
    kind,
    parts: params.map((p) =>
      'field' in p
        ? { name: p.name, kind: 'field', path: p.field }
        : { name: p.name, kind: 'literal', value: p.value },
    ),
  }
}

type FormBody = Extract<ConnectorFormatBody, { parts: ConnectorPart[] }>
function openParts(
  signature: string,
  data: FormBody,
  fields: readonly ConnectorField[],
  locale?: string,
) {
  const context = {
    fields,
    locale,
    bindingError(part: ConnectorPart) {
      return part.kind === 'literal' ||
        context.fields.some(
          (f) => f.path === part.path && accepts(f, part.kind === 'file', true),
        )
        ? ''
        : translate(context.locale)(
            'Check the field',
            'Vérifiez le champ',
            'Comprueba el campo',
          ) +
            ' · ' +
            part.path
    },
  }
  const session = createStructureSession(
    formDataSessionAdapter,
    { kind: data.kind, parts: data.parts.map((p) => ({ ...p })) },
    context,
  )
  session.refresh()
  return {
    session,
    signature,
    context,
    data,
    selected: session.root.children[0]?.id ?? session.root.id,
  }
}

export function createFormats() {
  const editors = new Map<Kind, ReturnType<typeof openParts>>()
  const cache = shallowReactive(
    new Map<Kind, { draft: ConnectorFormatBody; last: ConnectorFormatBody }>(),
  )
  return function formats(
    item: RestConnector,
    params: ConnectorParameter[],
    fields: readonly ConnectorField[],
    locale: string | undefined,
    save: (body: ConnectorFormatBody | undefined, valid: boolean) => void,
  ) {
    const t = translate(locale)
    const current =
      item.body && item.body.kind !== 'json' ? toRaw(item.body) : undefined
    const names: Record<Kind, string> = {
      text: t('Text', 'Texte', 'Texto'),
      xml: 'XML',
      urlencoded: 'URL-encoded',
      multipart: 'Multipart',
    }
    function update(draft: ConnectorFormatBody, starting = false) {
      const error = formatError(draft, fields, locale)
      const last = error
        ? (cache.get(draft.kind)?.last ?? initial(draft.kind, []))
        : draft
      cache.set(draft.kind, { draft, last })
      save(!error || starting ? last : undefined, !error)
    }
    const select = h(
      'select',
      {
        class: 'fv-format-select',
        'aria-label': t('Other formats', 'Autres formats', 'Otros formatos'),
        value: current?.kind ?? '',
        onChange: (e: Event) => {
          const kind = (e.target as HTMLSelectElement).value as Kind
          update(cache.get(kind)?.draft ?? initial(kind, params), true)
        },
      },
      [
        h(
          'option',
          { value: '', disabled: true, selected: !current },
          t('Other formats', 'Autres formats', 'Otros formatos'),
        ),
        ...Object.entries(names).map(([v, label]) =>
          h('option', { value: v, selected: current?.kind === v }, label),
        ),
      ],
    )
    if (!current) return { select }
    const previous = cache.get(current.kind)
    const body = previous?.last === current ? previous.draft : current
    if (body !== previous?.draft)
      cache.set(body.kind, { draft: body, last: body })
    const error = formatError(body, fields, locale)
    const contentType = item.headers?.find(
      (h) => h.name.toLowerCase() === 'content-type',
    )
    const conflict =
      contentType &&
      (body.kind === 'multipart' ||
        !('value' in contentType) ||
        contentType.value.split(';')[0].trim().toLowerCase() !==
          bodyMime[body.kind])
    function choices(file: boolean, list: boolean) {
      return [
        h(
          'option',
          { value: '' },
          t('Select a field', 'Choisir un champ', 'Elegir campo'),
        ),
        ...fields
          .filter((f) => accepts(f, file, list))
          .map((f) =>
            h(
              'option',
              { value: f.path },
              f.label && f.label !== f.path ? f.label + ' · ' + f.path : f.path,
            ),
          ),
      ]
    }
    function template(
      data: Extract<ConnectorFormatBody, { template: string }>,
    ) {
      let area: HTMLTextAreaElement
      return [
        h(
          'select',
          {
            'aria-label': t(
              'Insert variable',
              'Insérer une variable',
              'Insertar variable',
            ),
            value: '',
            onChange: (e: Event) => {
              const el = e.target as HTMLSelectElement
              if (!el.value) return
              area.setRangeText(
                '{{' + el.value + '}}',
                area.selectionStart,
                area.selectionEnd,
                'end',
              )
              el.value = ''
              update({ ...data, template: area.value })
              area.focus()
            },
          },
          choices(false, false),
        ),
        h('textarea', {
          ref: (el) => {
            area = el as HTMLTextAreaElement
          },
          'aria-label': names[data.kind],
          value: data.template,
          spellcheck: false,
          onInput: (e: Event) =>
            update({
              ...data,
              template: (e.target as HTMLTextAreaElement).value,
            }),
        }),
        h(
          'small',
          t(
            'Insert a variable such as {{client.id}}.',
            'Insérez une variable comme {{client.id}}.',
            'Inserta una variable como {{client.id}}.',
          ),
        ),
      ]
    }
    function parts(data: FormBody) {
      const labels = {
        literal: t('Text', 'Texte', 'Texto'),
        field: t('Field', 'Champ', 'Campo'),
        file: t('File', 'Fichier', 'Archivo'),
      }
      const signature = JSON.stringify([
        locale,
        fields.map((f) => [f.path, f.type]),
      ])
      let editor = editors.get(data.kind)
      if (!editor || editor.data !== data) {
        editor = openParts(signature, data, fields, locale)
        editors.set(data.kind, editor)
      }
      const state = editor
      const { session, context } = state
      if (signature !== state.signature) {
        context.fields = fields
        context.locale = locale
        state.signature = signature
        session.refresh()
      }
      const root = session.root
      function send(
        command: StructureCommand<ConnectorPart | FormBody['kind']>,
      ) {
        const result = session.dispatch(command)
        if (result.status !== 'rejected') {
          state.selected = result.id
          state.data =
            result.status === 'valid'
              ? session.document
              : {
                  kind: data.kind,
                  parts: session.draft.children.map(
                    (row) => row.value as ConnectorPart,
                  ),
                }
          update(state.data)
        }
        return result
      }
      function add(value: ConnectorPart) {
        send({
          type: 'add',
          id: root.id,
          node: { value },
          slot: {
            kind: 'item',
            collection: 'parts',
            index: root.children.length,
          },
        })
      }
      function controls({ node, field }: StructurePropertyContext) {
        if (node.slot.kind !== 'item')
          return h(
            'small',
            t(
              'Select a part or add a value.',
              'Sélectionnez une partie ou ajoutez une valeur.',
              'Selecciona una parte o añade un valor.',
            ),
          )
        const part = data.parts[node.slot.index]
        const name = t('Name', 'Nom', 'Nombre')
        const source = t('Source', 'Source', 'Origen')
        const value =
          part.kind === 'literal'
            ? t('Value', 'Valeur', 'Valor')
            : labels[part.kind]
        function set(next: ConnectorPart) {
          send(
            next.kind === part.kind
              ? { type: 'edit', id: node.id, value: next }
              : { type: 'changeType', id: node.id, node: { value: next } },
          )
        }
        return [
          h('label', [
            name,
            h('input', {
              ...field('name'),
              'aria-label': name,
              value: part.name,
              onInput: (e: Event) =>
                set({ ...part, name: (e.target as HTMLInputElement).value }),
            }),
          ]),
          h('label', [
            source,
            h(
              'select',
              {
                ...field('kind'),
                'aria-label': source,
                value: part.kind,
                onChange: (e: Event) => {
                  const kind = (e.target as HTMLSelectElement)
                    .value as ConnectorPart['kind']
                  set(
                    kind === 'literal'
                      ? { kind, name: part.name, value: '' }
                      : { kind, name: part.name, path: '' },
                  )
                },
              },
              Object.entries(labels)
                .filter(([k]) => k !== 'file' || data.kind === 'multipart')
                .map(([v, l]) =>
                  h('option', { value: v, selected: part.kind === v }, l),
                ),
            ),
          ]),
          h('label', [
            value,
            part.kind === 'literal'
              ? h('input', {
                  ...field('value'),
                  'aria-label': value,
                  value: part.value,
                  onInput: (e: Event) =>
                    set({
                      ...part,
                      value: (e.target as HTMLInputElement).value,
                    }),
                })
              : h(
                  'select',
                  {
                    ...field('path'),
                    'aria-label': value,
                    value: part.path,
                    onChange: (e: Event) =>
                      set({
                        ...part,
                        path: (e.target as HTMLSelectElement).value,
                      }),
                  },
                  choices(part.kind === 'file', true),
                ),
          ]),
        ]
      }
      return [
        h('div', { class: 'fv-format-add' }, [
          h(
            'button',
            {
              type: 'button',
              onClick: () => add({ name: '', kind: 'literal', value: '' }),
            },
            t('+ Add value', '+ Ajouter une valeur', '+ Añadir valor'),
          ),
          data.kind === 'multipart' &&
            h(
              'button',
              {
                type: 'button',
                onClick: () =>
                  add({
                    name: 'file',
                    kind: 'file',
                    path: fields.find((f) => f.type === 'file')?.path ?? '',
                  }),
              },
              t('+ Add file', '+ Ajouter un fichier', '+ Añadir archivo'),
            ),
        ]),
        h(
          StructureTree,
          {
            root,
            locale,
            label: names[data.kind],
            selectedId: state.selected,
            'onUpdate:selectedId': (id: string) => {
              state.selected = id
            },
            dispatch: send,
          },
          { properties: controls },
        ),
        data.kind === 'multipart' &&
          h(
            'small',
            t(
              'Local files only. The browser sets the multipart boundary.',
              'Fichiers locaux uniquement. Le navigateur définit la frontière multipart.',
              'Solo archivos locales. El navegador define el límite multipart.',
            ),
          ),
      ]
    }
    return {
      select,
      invalid: !!error || !!conflict,
      tree: h('div', { class: 'fv-format-editor', key: body.kind }, [
        h('code', bodyMime[body.kind]),
        ...('template' in body ? template(body) : parts(body)),
        error && h('small', { role: 'alert' }, error),
        conflict &&
          h(
            'small',
            { role: 'alert' },
            t(
              'Remove the Content-Type header.',
              'Retirez l’en-tête Content-Type.',
              'Elimina la cabecera Content-Type.',
            ),
          ),
      ]),
    }
  }
}
