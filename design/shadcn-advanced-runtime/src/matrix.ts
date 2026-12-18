import {
  defineComponent,
  h,
  ref,
  useId,
  onMounted,
  onBeforeUnmount,
  type PropType,
} from 'vue'
import { connect, mapProps, useField } from '@formivue/vue'
import type { Field } from '@formivue/core'
import { labelFromField } from './fields'
import {
  validMatrix,
  validCell,
  validChoice,
  importCells,
  tableRow,
  type MatrixRow,
  type MatrixColumn,
  type MatrixValue,
  type MatrixCell,
} from './matrix-data'

function matrix(table: boolean) {
  const name = table ? 'MatrixTable' : 'Matrix'
  const Control = defineComponent({
    name,
    inheritAttrs: false,
    props: {
      rows: { type: Array as PropType<MatrixRow[]>, default: () => [] },
      columns: { type: Array as PropType<MatrixColumn[]>, default: () => [] },
      value: { type: Object as PropType<MatrixValue>, default: () => ({}) },
      multiple: Boolean,
      disabled: Boolean,
      readOnly: Boolean,
      readPretty: Boolean,
      required: Boolean,
      allowPaste: { type: Boolean, default: true },
      allowImport: { type: Boolean, default: true },
      importText: { type: String, default: 'Import CSV' },
      errorText: { type: String, default: 'Invalid or missing value' },
      configText: {
        type: String,
        default: 'Check row and column IDs, labels and types',
      },
    },
    emits: ['change'],
    setup(props, { attrs, emit }) {
      const field = useField<Field>()
      const id = useId()
      const error = ref('')
      const locked = () => props.disabled || props.readOnly || props.readPretty
      const valid = () => validMatrix(props.rows, props.columns)
      const required = (row: MatrixRow, col?: MatrixColumn) =>
        !!(props.required || row.required || col?.required)
      const validator = (value: MatrixValue) => {
        if (!valid()) return props.configText
        if (
          value != null &&
          (typeof value !== 'object' || Array.isArray(value))
        )
          return props.errorText
        for (const row of props.rows) {
          if (!table) {
            if (
              !validChoice(
                value?.[row.id],
                props.columns,
                props.multiple,
                required(row),
              )
            )
              return props.errorText + ' — ' + row.label
          } else {
            const saved = value?.[row.id]
            if (
              saved != null &&
              (typeof saved !== 'object' || Array.isArray(saved))
            )
              return props.errorText + ' — ' + row.label
            const data = tableRow(value, row.id)
            for (const col of props.columns) {
              if (!validCell(col, data[col.id], required(row, col)))
                return props.errorText + ' — ' + row.label + ' / ' + col.label
            }
          }
        }
        return ''
      }
      onMounted(() => {
        const target = field.value
        if (!target?.setValidator) return
        const existing = target.validator
        target.setValidator([
          ...(Array.isArray(existing) ? existing : existing ? [existing] : []),
          validator,
        ])
      })
      onBeforeUnmount(() => {
        const target = field.value
        if (Array.isArray(target?.validator))
          target.setValidator(
            target.validator.filter((rule) => rule !== validator),
          )
      })
      const commit = (next: MatrixValue) => {
        if (locked()) return
        error.value = ''
        emit('change', next)
      }
      function load(text: string, origin?: [number, number]) {
        if (
          locked() ||
          !valid() ||
          (origin ? !props.allowPaste : !props.allowImport)
        )
          return
        try {
          commit(
            importCells(
              text,
              props.rows,
              props.columns,
              props.value,
              props.required,
              origin,
            ),
          )
        } catch (cause) {
          error.value =
            props.errorText +
            ' — ' +
            (cause instanceof Error ? cause.message : 'CSV')
        }
      }
      const navigate = (e: KeyboardEvent, r: number, c: number) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [r, c - 1],
          ArrowRight: [r, c + 1],
          ArrowUp: [r - 1, c],
          ArrowDown: [r + 1, c],
          Enter: [r + 1, c],
        }
        if (!Object.prototype.hasOwnProperty.call(moves, e.key)) return
        const move = moves[e.key]
        const input = e.currentTarget as HTMLElement
        if (
          input.tagName === 'SELECT' &&
          (e.key === 'ArrowUp' || e.key === 'ArrowDown')
        )
          return
        const target = input
          .closest('table')
          ?.querySelector<HTMLElement>('[data-cell="' + move.join('-') + '"]')
        // Native radio arrows wrap and can change an answer at the edge.
        if (!target && table && e.key !== 'Enter') return
        e.preventDefault()
        target?.focus()
        if (!table && !props.multiple && move[0] === r) target?.click()
      }
      function cell(row: MatrixRow, col: MatrixColumn, r: number, c: number) {
        const label = row.label + ' / ' + col.label
        const common = {
          'aria-label': label,
          'data-cell': r + '-' + c,
          disabled: locked(),
          onKeydown: (event: KeyboardEvent) => navigate(event, r, c),
        }
        const raw = props.value?.[row.id]
        if (!table) {
          const selected = Array.isArray(raw) ? raw : []
          const checked = props.multiple
            ? selected.includes(col.id)
            : raw === col.id
          if (props.readPretty) return checked ? '✓' : '—'
          return h('input', {
            ...common,
            type: props.multiple ? 'checkbox' : 'radio',
            name: id + '-' + row.id,
            checked,
            'aria-required': required(row),
            'aria-invalid': !validChoice(
              raw,
              props.columns,
              props.multiple,
              required(row),
            ),
            onChange: () => {
              const next = props.multiple
                ? checked
                  ? selected.filter((key) => key !== col.id)
                  : [...selected, col.id]
                : col.id
              commit({ ...props.value, [row.id]: next })
            },
          })
        }
        const data = tableRow(props.value, row.id)
        const value = data[col.id]
        if (props.readPretty) return value == null ? '—' : String(value)
        const update = (v: MatrixCell) => {
          const next = { ...data }
          if (v === '') delete next[col.id]
          else next[col.id] = v
          commit({ ...props.value, [row.id]: next })
        }
        const control = {
          ...common,
          class:
            'w-full min-w-24 rounded border bg-background px-2 py-1 aria-invalid:border-destructive',
          'aria-required': required(row, col),
          'aria-invalid': !validCell(col, value, required(row, col)),
          onPaste: (event: ClipboardEvent) => {
            if (!props.allowPaste || locked() || !event.clipboardData) return
            event.preventDefault()
            load(event.clipboardData.getData('text/plain'), [r, c])
          },
        }
        if (col.type === 'boolean' || col.type === 'select') {
          const choices =
            col.type === 'boolean' ? ['true', 'false'] : col.options
          return h(
            'select',
            {
              ...control,
              value: value == null ? '' : String(value),
              onChange: (e: Event) => {
                const text = (e.target as HTMLSelectElement).value
                update(col.type === 'boolean' && text ? text === 'true' : text)
              },
            },
            [
              h('option', { value: '' }, '—'),
              ...choices.map((option) =>
                h('option', { key: option, value: option }, option),
              ),
            ],
          )
        }
        return h('input', {
          ...control,
          type: col.type || 'text',
          value: value ?? '',
          min: col.min,
          max: col.max,
          step: col.type === 'number' ? 'any' : undefined,
          onInput: (e: Event) => {
            const input = e.target as HTMLInputElement
            update(
              col.type === 'number' && input.value !== ''
                ? input.valueAsNumber
                : input.value,
            )
          },
        })
      }
      return () => {
        if (!valid()) return h('div', { role: 'alert' }, props.configText)
        return h('div', { ...attrs, class: ['space-y-2', attrs.class] }, [
          table &&
            props.allowImport &&
            !locked() &&
            h(
              'label',
              {
                class:
                  'inline-flex cursor-pointer rounded border px-3 py-1 focus-within:ring-2',
              },
              [
                props.importText,
                h('input', {
                  type: 'file',
                  accept: '.csv,text/csv',
                  class: 'sr-only',
                  onChange: async (e: Event) => {
                    const input = e.target as HTMLInputElement
                    const file = input.files?.[0]
                    if (!file) return
                    input.value = ''
                    try {
                      load(await file.text())
                    } catch {
                      error.value = props.errorText + ' — CSV'
                    }
                  },
                }),
              ],
            ),
          error.value &&
            h('div', { role: 'alert', class: 'text-destructive' }, error.value),
          h('div', { class: 'overflow-x-auto' }, [
            h(
              'table',
              {
                'aria-label': attrs['aria-label'] || name,
                class: 'w-full border-collapse text-sm',
              },
              [
                h('thead', [
                  h('tr', [
                    h('td'),
                    ...props.columns.map((col) =>
                      h(
                        'th',
                        {
                          key: col.id,
                          scope: 'col',
                          class: 'border bg-muted p-2',
                        },
                        col.label + (table && col.required ? ' *' : ''),
                      ),
                    ),
                  ]),
                ]),
                h(
                  'tbody',
                  props.rows.map((row, r) =>
                    h('tr', { key: row.id }, [
                      h(
                        'th',
                        {
                          scope: 'row',
                          class: 'border bg-muted p-2 text-left',
                        },
                        row.label + (required(row) ? ' *' : ''),
                      ),
                      ...props.columns.map((col, c) =>
                        h(
                          'td',
                          { key: col.id, class: 'border p-2 text-center' },
                          [cell(row, col, r, c)],
                        ),
                      ),
                    ]),
                  ),
                ),
              ],
            ),
          ]),
        ])
      }
    },
  })
  return connect(
    Control,
    labelFromField,
    mapProps((_, field) => ({
      readPretty: field.pattern === 'readPretty',
      required: 'required' in field && field.required,
    })),
  )
}
export const Matrix = matrix(false)
export const MatrixTable = matrix(true)
