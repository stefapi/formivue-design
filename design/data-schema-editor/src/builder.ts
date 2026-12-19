import type { FormDocuments } from '@formivue-design/formivue-transformer'
import {
  copyJson,
  pointerSegments,
  valueAt,
  isJsonObject,
  type DocumentI18nConfig,
} from '@formivue/json-schema'
import { Button } from '@formivue-design/vue-ui'
import {
  createStructureSession,
  type StructureCommand,
  type StructureNode,
} from '@formivue-design/structure-editor'
import {
  StructureTree,
  type StructurePropertyContext,
  type TreeResult,
} from '@formivue-design/structure-editor/vue'
import {
  computed,
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  watchEffect,
  type PropType,
  type VNode,
} from 'vue'
import { localTexts, translationBadge, type LocalTexts } from './translations'
import { dataSchemaSessionAdapter, type SchemaValue } from './schemaSession'
import type { SchemaDetails } from './structure'
import { labels, typeNames, types, type Message } from './keywords'

type Model = FormDocuments['dataSchema']
type Schema = Record<string, unknown> | boolean
type Translate = (message: Message) => string
const fieldName = ['Field name', 'Nom du champ', 'Nombre del campo'] as const
const addField = ['Add field', 'Ajouter un champ', 'Añadir campo'] as const
const required = ['Required', 'Obligatoire', 'Obligatorio'] as const
const description = ['Description', 'Description', 'Descripción'] as const
const settings = [
  'Field settings',
  'Réglages du champ',
  'Ajustes del campo',
] as const
const itemsLabel = [
  'Array items',
  'Éléments du tableau',
  'Elementos de la lista',
] as const
const fieldControl =
  'schema-builder-control min-w-0 rounded border border-transparent bg-transparent text-sm hover:border-input focus:border-input focus:bg-background focus-visible:outline-2 focus-visible:outline-ring'
const own = (object: object, key: string) =>
  Object.prototype.hasOwnProperty.call(object, key)
const from = (event: Event) => (event.target as HTMLInputElement).value

export const SchemaBuilder = defineComponent({
  name: 'SchemaBuilder',
  props: {
    modelValue: { type: Object as PropType<Model>, required: true },
    t: { type: Function as PropType<Translate>, required: true },
    selected: String,
    searchable: Boolean,
    i18n: Object as PropType<DocumentI18nConfig>,
    locale: String,
    linked: { type: Object as PropType<ReadonlySet<string>>, required: true },
    componentLabel: Function as PropType<
      (pointer: string) => string | undefined
    >,
  },
  emits: {
    inspect: (pointer: string, trigger?: HTMLElement, translations = false) =>
      typeof pointer === 'string' &&
      (!trigger || !!trigger.focus) &&
      typeof translations === 'boolean',
    'update:modelValue': (schema: Model) => !!schema,
  },
  setup(props, { emit }) {
    const root = ref<HTMLElement>()

    const t = (message: Message) => props.t(message)
    const context = {
      get linked() {
        return props.linked
      },
      componentLabel: (pointer: string) => props.componentLabel?.(pointer),
    }
    const session = createStructureSession(
      dataSchemaSessionAdapter,
      copyJson(props.modelValue) as Model,
      context,
    )
    const view = shallowRef(session.root)
    const selected = ref(view.value.id)
    const languageFilter = ref('')
    const summaries = computed(() => {
      const index = new Map<string, LocalTexts>()
      const config = props.i18n
      if (config) {
        function visit(node: StructureNode<SchemaDetails>) {
          const schema = valueAt(
            props.modelValue,
            pointerSegments(node.details.pointer),
          )
          index.set(node.id, localTexts(schema, config))
          node.children.forEach(visit)
        }
        visit(view.value)
      }
      return index
    })
    const filterNode = computed(() => {
      const tag = languageFilter.value
      if (
        !props.i18n ||
        !tag ||
        (tag !== '*' && !props.i18n.locales.includes(tag))
      )
        return
      return (node: StructureNode) => {
        const missing = summaries.value.get(node.id)?.missing
        return tag === '*' ? !!missing?.length : !!missing?.includes(tag)
      }
    })
    function filterControl() {
      if (!props.i18n) return null
      const missing = t([
        'Missing translations',
        'Traductions manquantes',
        'Traducciones pendientes',
      ])
      return h(
        'select',
        {
          class: fieldControl,
          'aria-label': missing,
          value: filterNode.value ? languageFilter.value : '',
          onChange: (event: Event) => {
            languageFilter.value = from(event)
          },
        },
        [
          h(
            'option',
            { value: '' },
            t(['All fields', 'Tous les champs', 'Todos los campos']),
          ),
          h('option', { value: '*' }, missing),
          ...props.i18n.locales.map((tag) =>
            h('option', { key: tag, value: tag }, missing + ' · ' + tag),
          ),
        ],
      )
    }
    const byPointer = new Map<string, StructureNode<SchemaDetails>>()
    function refresh(error?: { id: string; message: string }) {
      const tree = session.root
      byPointer.clear()
      function visit(node: StructureNode<SchemaDetails>) {
        byPointer.set(node.details!.pointer, node)
        if (error?.id === node.id)
          Object.assign(node, {
            diagnostics: [
              {
                code: 'rename',
                field: 'name',
                severity: 'error',
                message: error.message,
              },
            ],
          })
        node.children.forEach(visit)
      }
      visit(tree)
      view.value = tree
    }
    // Advanced settings and the source editor also own schema updates.
    watchEffect(() => {
      session.replace(copyJson(props.modelValue) as Model)
      refresh()
      if (props.selected !== undefined) {
        const owner = byPointer.get(props.selected)
        if (owner) selected.value = owner.id
      }
    })
    function send(command: StructureCommand<SchemaValue>): TreeResult {
      const result = session.dispatch(command)
      if (result.status === 'rejected') {
        const message =
          result.reason === 'invalid-name'
            ? t([
                'Choose a non-empty, unique name.',
                'Choisissez un nom unique et non vide.',
                'Elige un nombre único y no vacío.',
              ])
            : result.reason === 'dependency-conflict'
              ? t([
                  'The destination already has a dependency rule.',
                  'Ce nom possède déjà une règle de dépendance.',
                  'El destino ya tiene una regla de dependencia.',
                ])
              : result.reason
        refresh({ id: command.id, message })
        return result
      }
      refresh()
      selected.value = result.id
      if (result.status === 'valid') emit('update:modelValue', session.document)
      return result
    }
    function add(
      pointer: string,
      collection: 'properties' | '$defs' | 'items',
    ) {
      const parent = byPointer.get(pointer)
      if (!parent) return
      const schema = valueAt(props.modelValue, pointerSegments(pointer))
      const names =
        isJsonObject(schema) && isJsonObject(schema[collection])
          ? schema[collection]
          : {}
      const base = collection === 'properties' ? 'field' : 'definition'
      let name = base
      for (let i = 2; own(names, name); i++) name = base + i
      const result = send({
        type: 'add',
        id: parent.id,
        node: { value: { type: collection === '$defs' ? 'object' : 'string' } },
        slot:
          collection === 'items'
            ? { kind: 'fixed', name: 'items', optional: true }
            : { kind: 'property', collection, name },
      })
      if (result.status === 'valid') languageFilter.value = ''
      if (result.status === 'valid')
        nextTick(() => {
          const panel = root.value?.querySelector('.fv-structure-properties')
          const input =
            panel?.querySelector<HTMLInputElement>('[data-field-name]')
          if (input) {
            input.focus()
            input.select()
          } else panel?.querySelector<HTMLElement>('[data-field-type]')?.focus()
        })
    }
    function typeControl(
      schema: Schema,
      pointer: string,
      name: string,
      id: string,
    ) {
      const translateType = (type: string) =>
        own(typeNames, type)
          ? t(typeNames[type as keyof typeof typeNames])
          : type
      const declared =
        typeof schema === 'boolean' ? String(schema) : schema.type
      const value = Array.isArray(declared)
        ? 'union'
        : typeof declared === 'string'
          ? declared
          : ''
      const special = Array.isArray(declared)
        ? declared.map(translateType).join(' / ')
        : translateType(value)
      const allowed = [...types, 'true', 'false'] as string[]
      return h(
        'select',
        {
          class: 'schema-builder-type ' + fieldControl,
          'aria-label': `${t(['Type', 'Type', 'Tipo'])} · ${name}`,
          value,
          'data-field-type': pointer,
          'data-schema-type': value,
          onChange: (event: Event) => {
            const type = from(event)
            send({ type: 'changeType', id, node: { value: { type } } })
          },
        },
        [
          h(
            'option',
            { value: '' },
            typeof schema !== 'boolean' && (schema.$ref || schema.$dynamicRef)
              ? t(labels.$ref)
              : t(['Any type', 'Tout type', 'Cualquier tipo']),
          ),
          value && !allowed.includes(value)
            ? h('option', { value, disabled: true, selected: true }, special)
            : null,
          ...types.map((type) =>
            h(
              'option',
              { key: type, value: type, selected: type === value },
              translateType(type),
            ),
          ),
          h(
            'option',
            { value: 'true', selected: value === 'true' },
            t(['True schema', 'Schéma vrai', 'Esquema verdadero']),
          ),
          h(
            'option',
            { value: 'false', selected: value === 'false' },
            t(['False schema', 'Schéma faux', 'Esquema falso']),
          ),
        ],
      )
    }

    function addButton(label: Message, onClick: () => void, name = t(label)) {
      return h(
        Button,
        { type: 'default', size: 'small', onClick, 'aria-label': name },
        () => `+ ${t(label)}`,
      )
    }

    function settingsButton(pointer: string, label: string) {
      return h(
        'button',
        {
          type: 'button',
          class: 'schema-builder-settings',
          'aria-label': label,
          'aria-haspopup': 'dialog',
          onClick: (event: MouseEvent) =>
            emit('inspect', pointer, event.currentTarget as HTMLElement),
        },
        pointer ? t(settings) : label,
      )
    }
    function translationsButton(pointer: string, name: string) {
      const label = t(['Translations', 'Traductions', 'Traducciones'])
      return h(
        'button',
        {
          type: 'button',
          class: 'schema-builder-settings',
          'aria-haspopup': 'dialog',
          'aria-label': label + ' · ' + name,
          onClick: (event: MouseEvent) =>
            emit('inspect', pointer, event.currentTarget as HTMLElement, true),
        },
        label,
      )
    }
    function controls({ node, can, field }: StructurePropertyContext) {
      const { id, slot } = node
      const details = node.details as SchemaDetails
      const { pointer, linked, additions } = details
      const schema = valueAt(
        props.modelValue,
        pointerSegments(pointer),
      ) as Schema
      if (slot.kind === 'root')
        return [
          settingsButton(
            '',
            t(['Schema settings', 'Réglages du schéma', 'Ajustes del esquema']),
          ),
          ...(props.i18n
            ? [
                translationsButton(
                  '',
                  t(['Root schema', 'Schéma racine', 'Esquema raíz']),
                ),
              ]
            : []),
        ]
      const name =
        slot.kind === 'property'
          ? slot.name || '""'
          : slot.kind === 'item'
            ? '#' + (slot.index + 1)
            : t(itemsLabel)
      const describe = (message: Message) => t(message) + ' · ' + name
      const controls: VNode[] = []
      if (slot.kind === 'property' && can('rename')) {
        controls.push(
          h('label', [
            t(fieldName),
            h('input', {
              ...field('name'),
              class: fieldControl,
              'aria-label': describe(fieldName),
              'data-field-name': pointer,
              value: slot.name,
              onBlur: (event: FocusEvent) => {
                const input = event.target as HTMLInputElement
                if (
                  input.value !== slot.name &&
                  send({ type: 'rename', id, name: input.value }).status !==
                    'valid'
                )
                  input.value = slot.name
              },
              onKeydown: (event: KeyboardEvent) => {
                if (
                  event.isComposing ||
                  !['Enter', 'Escape'].includes(event.key)
                )
                  return
                event.preventDefault()
                event.stopPropagation()
                const input = event.target as HTMLInputElement
                if (event.key === 'Escape') input.value = slot.name
                input.blur()
              },
            }),
          ]),
        )
      } else if (linked)
        controls.push(
          h(
            'p',
            { class: 'schema-builder-linked' },
            t([
              'Linked to the form',
              'Lié au formulaire',
              'Vinculado al formulario',
            ]),
          ),
        )
      if (can('changeType'))
        controls.push(
          h('label', [
            t(['Type', 'Type', 'Tipo']),
            typeControl(schema, pointer, name, id),
          ]),
        )
      if (typeof schema !== 'boolean' && can('edit'))
        controls.push(
          h('label', [
            t(description),
            h('input', {
              ...field('description'),
              class: fieldControl,
              'aria-label': describe(description),
              value:
                typeof schema.description === 'string'
                  ? schema.description
                  : '',
              onInput: (event: Event) =>
                send({ type: 'edit', id, value: { description: from(event) } }),
            }),
          ]),
        )
      if (details.required !== undefined)
        controls.push(
          h('label', { class: 'schema-builder-required' }, [
            h('input', {
              type: 'checkbox',
              checked: details.required,
              'aria-label': describe(required),
              onChange: (event: Event) =>
                send({
                  type: 'edit',
                  id,
                  value: {
                    required: (event.target as HTMLInputElement).checked,
                  },
                }),
            }),
            t(required),
          ]),
        )
      controls.push(
        h('div', { class: 'schema-builder-actions' }, [
          ...additions.map((key) => {
            const label = key === 'items' ? itemsLabel : addField
            return addButton(label, () => add(pointer, key), describe(label))
          }),
          settingsButton(pointer, describe(settings)),
          props.i18n &&
            typeof schema !== 'boolean' &&
            translationsButton(pointer, name),
          can('remove') &&
            h(
              'button',
              {
                type: 'button',
                class: 'schema-builder-delete',
                'aria-label': describe(['Delete', 'Supprimer', 'Eliminar']),
                onClick: () => send({ type: 'remove', id }),
              },
              t(['Delete', 'Supprimer', 'Eliminar']),
            ),
        ]),
      )
      return controls
    }
    return () =>
      h(
        'section',
        {
          ref: root,
          class: 'schema-builder',
          'aria-label': t([
            'Schema fields',
            'Champs du schéma',
            'Campos del esquema',
          ]),
        },
        [
          h('div', { class: 'schema-builder-header' }, [
            h(
              'h3',
              { class: 'font-semibold' },
              t(['Fields', 'Champs', 'Campos']),
            ),
            h('div', { class: 'flex flex-wrap items-center gap-2' }, [
              filterControl(),
              addButton(addField, () => add('', 'properties')),
              addButton(
                [
                  'Add definition',
                  'Ajouter une définition',
                  'Añadir definición',
                ],
                () => add('', '$defs'),
              ),
            ]),
          ]),
          h(
            StructureTree,
            {
              root: view.value,
              filterNode: filterNode.value,
              selectedId: selected.value,
              'onUpdate:selectedId': (id: string) => (selected.value = id),
              dispatch: send,
              locale: props.locale,
              searchable: props.searchable,
              label: t(['Root schema', 'Schéma racine', 'Esquema raíz']),
            },
            {
              properties: controls,
              badge: ({ node }: { node: StructureNode }) =>
                props.i18n &&
                translationBadge(summaries.value.get(node.id), props.i18n, t),
            },
          ),
        ],
      )
  },
})
