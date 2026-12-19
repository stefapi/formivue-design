import {
  applyJsonPatch,
  copyJson,
  dataSchemaResources,
  isJsonObject,
  jsonPointer,
  valueAt,
  type JsonObject,
  type JsonValue,
} from '@formivue/json-schema'
import { Button } from '@formivue-design/vue-ui'
import type { FormDocuments } from '@formivue-design/formivue-transformer'
import {
  computed,
  defineComponent,
  h,
  ref,
  shallowRef,
  watch,
  type PropType,
} from 'vue'

import {
  createStructureSession,
  parseStructureJson,
  type StructureCommand,
  type StructureSessionAdapter,
  type StructureSeed,
} from '@formivue-design/structure-editor'
import {
  StructureTree,
  StructureSource,
  type LoadMonaco,
  type StructurePropertyContext,
} from '@formivue-design/structure-editor/vue'
import { valueDescriptor, valueKind } from './structure'

interface ValueRow {
  kind: string
  examples?: JsonValue[]
  input?: string
}

function seed(
  value: JsonValue | undefined,
  schema: unknown,
  registry: ReturnType<typeof dataSchemaResources>,
): StructureSeed<ValueRow> {
  let shape = isJsonObject(schema) ? schema : {}
  if (isJsonObject(schema)) {
    const reference = registry.resolve(
      schema,
      schema.$ref ?? schema.$dynamicRef,
    )?.schema
    if (isJsonObject(reference)) shape = { ...reference, ...shape }
  }

  const row: ValueRow = { kind: valueKind(value) }
  if (Array.isArray(shape.examples))
    row.examples = copyJson(shape.examples) as JsonValue[]
  if (Array.isArray(value)) {
    const prefix = Array.isArray(shape.prefixItems) ? shape.prefixItems : []
    return {
      value: row,
      children: value.map((item, index) => ({
        slot: { kind: 'item', index },
        ...seed(item, prefix[index] ?? shape.items, registry),
      })),
    }
  }
  if (!isJsonObject(value)) return { value: row }
  const properties = isJsonObject(shape.properties) ? shape.properties : {}
  const keys = new Set([...Object.keys(value), ...Object.keys(properties)])
  return {
    value: row,
    children: [...keys].map((name) => ({
      slot: { kind: 'property', name },
      ...seed(
        Object.prototype.hasOwnProperty.call(value, name)
          ? value[name]
          : undefined,
        properties[name],
        registry,
      ),
    })),
  }
}

export const DataValuesEditor = defineComponent({
  name: 'DataValuesEditor',
  props: {
    modelValue: { type: Object as PropType<JsonObject>, required: true },
    schema: {
      type: Object as PropType<FormDocuments['dataSchema']>,
      required: true,
    },
    locale: { type: String, default: 'en' },
    loadMonaco: Function as PropType<LoadMonaco>,
  },
  emits: { 'update:modelValue': (data: JsonObject) => !!data },
  setup(props, { emit }) {
    const t = (en: string, fr: string, es: string) =>
      props.locale.startsWith('fr')
        ? fr
        : props.locale.startsWith('es')
          ? es
          : en

    const adapter: StructureSessionAdapter<JsonObject, ValueRow> = {
      reopenOnCommit: true,
      open: (data) =>
        seed(data, props.schema, dataSchemaResources(props.schema)),
      describeNode({ slot, value, children }) {
        return {
          ...valueDescriptor(value.kind, slot, !!children.length),
          label:
            value.kind === 'missing'
              ? t('Absent', 'Absent', 'Ausente')
              : undefined,
        }
      },
      validate(_root, document, command, _context, { sourcePath }) {
        const path = sourcePath.map(String)
        const pointer = jsonPointer(path)
        try {
          if (command.type === 'edit') {
            const value = copyJson(
              parseStructureJson(command.value.input ?? '', {
                locale: props.locale,
              }),
            )
            if (!path.length) {
              if (!isJsonObject(value)) throw new Error()
              return { status: 'valid', document: value }
            }
            document = applyJsonPatch(document, [
              {
                op: command.value.kind === 'missing' ? 'add' : 'replace',
                path: pointer,
                value,
              },
            ]) as JsonObject
          } else if (command.type === 'remove') {
            document = applyJsonPatch(document, [
              { op: 'remove', path: pointer },
            ]) as JsonObject
          } else if (command.type === 'reorder') {
            const items = valueAt(document, path.slice(0, -1))
            if (!Array.isArray(items))
              return { status: 'rejected', reason: 'invalid-array' }
            items.splice(
              command.at,
              0,
              ...items.splice(Number(path[path.length - 1]), 1),
            )
          }
          return { status: 'valid', document }
        } catch {
          return {
            status: 'draft',
            issues: [
              {
                id: command.id,
                field: 'value',
                severity: 'error',
                code: 'invalid-value',
                message: path.length
                  ? t(
                      'Enter a valid JSON value',
                      'Saisir une valeur JSON valide',
                      'Introduce un valor JSON válido',
                    )
                  : t(
                      'Enter a JSON object',
                      'Saisir un objet JSON',
                      'Introduce un objeto JSON',
                    ),
              },
            ],
          }
        }
      },
    }
    const session = createStructureSession(
      adapter,
      copyJson(props.modelValue) as JsonObject,
      undefined,
    )
    const snapshot = () => ({ root: session.root, draft: session.draft })
    const view = shallowRef(snapshot())
    const selected = ref(view.value.root.id)
    const input = ref<string>()
    watch(
      () => [props.modelValue, props.schema, props.locale],
      () => {
        session.replace(copyJson(props.modelValue) as JsonObject)
        view.value = snapshot()
        input.value = undefined
      },
      { deep: true },
    )

    function send(command: StructureCommand<ValueRow>) {
      const result = session.dispatch(command)
      if (result.status !== 'rejected') {
        view.value = snapshot()
        if (result.status === 'valid') {
          input.value = undefined
          emit('update:modelValue', session.document)
        }
      }
      return result
    }
    const rows = computed(() => {
      const index = new Map<string, ValueRow>()
      function visit(row: typeof session.draft) {
        index.set(row.id, row.value)
        row.children.forEach(visit)
      }
      visit(view.value.draft)
      return index
    })
    function controls({ node, field }: StructurePropertyContext) {
      const path = node.path.map(String)
      const row = rows.value.get(node.id)!
      const { examples, kind } = row
      const original =
        kind === 'missing'
          ? ''
          : JSON.stringify(valueAt(props.modelValue, path), null, 2)
      const text = input.value ?? original
      const label = t('JSON value', 'Valeur JSON', 'Valor JSON')
      function change(raw: string) {
        input.value = raw
        send({ type: 'edit', id: node.id, value: { ...row, input: raw } })
      }
      return [
        h('div', { class: 'fv-value-source grid min-w-0 gap-1 text-sm' }, [
          h('strong', label),
          h(StructureSource, {
            key: node.id,
            locale: props.locale,
            loadMonaco: props.loadMonaco,
            label,
            source: text,
            restore: kind === 'missing' ? undefined : original,
            describedBy: field('value')['aria-describedby'],
            field: 'value',
            allowEmpty: kind === 'missing',
            error: !session.valid ? '' : undefined,
            textClass: 'min-w-0 rounded border bg-background p-2 font-mono',
            onEdit: (raw: string) => {
              input.value = raw
              if (!session.valid) {
                session.discard()
                view.value = snapshot()
              }
            },
          }),
        ]),
        examples?.length
          ? h(
              'select',
              {
                class: 'min-w-0 rounded border bg-background p-2 text-sm',
                'aria-label': t(
                  'Use a schema example',
                  'Utiliser un exemple du schéma',
                  'Usar un ejemplo del esquema',
                ),
                value: '',
                onChange(event: Event) {
                  const target = event.target as HTMLSelectElement
                  if (!target.value) return

                  change(
                    JSON.stringify(examples[Number(target.value)], null, 2),
                  )
                  target.value = ''
                },
              },
              [
                h(
                  'option',
                  { value: '' },
                  t(
                    'Use a schema example',
                    'Utiliser un exemple du schéma',
                    'Usar un ejemplo del esquema',
                  ),
                ),
                ...examples.map((example, index) =>
                  h(
                    'option',
                    { value: String(index) },
                    JSON.stringify(example),
                  ),
                ),
              ],
            )
          : null,
        h('div', { class: 'flex flex-wrap gap-2' }, [
          h(Button, { size: 'small', onClick: () => change(text) }, () =>
            t(
              'Set test value',
              'Définir la valeur d’essai',
              'Definir valor de prueba',
            ),
          ),

          kind !== 'missing' && path.length > 0
            ? h(
                Button,
                {
                  variant: 'outline',
                  size: 'small',
                  onClick: () => send({ type: 'remove', id: node.id }),
                },
                () => t('Remove value', 'Retirer la valeur', 'Quitar valor'),
              )
            : null,
        ]),
      ]
    }
    return () =>
      h(
        StructureTree,
        {
          root: view.value.root,
          locale: props.locale,
          label: t('Data path', 'Chemin de données', 'Ruta de datos'),
          selectedId: selected.value,
          'onUpdate:selectedId': (id: string) => {
            if (selected.value === id) return
            if (!session.valid) {
              session.discard()
              view.value = snapshot()
            }
            selected.value = id
            input.value = undefined
          },
          dispatch: send,
        },
        { properties: controls },
      )
  },
})
