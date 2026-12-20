import {
  defineComponent,
  h,
  ref,
  shallowRef,
  nextTick,
  useId,
  type PropType,
} from 'vue'
import { observer } from '@formivue/reactive-vue'
import { clone, isEqual } from '@formivue/shared'
import { GlobalRegistry } from '@formivue-design/core'
import { Button, Dialog, Select } from '@formivue-design/vue-ui'
import { MonacoInput } from '@formivue-design/vue-settings-form'
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  ShieldCheck,
  Plus,
  Trash2,
} from '@lucide/vue'
import { messages } from './messages'
import {
  createRows,
  limits,
  problem,
  serialize,
  type Row,
  type Rule,
} from './rules'

export interface IValidatorSetterProps {
  value?: any
  onChange?: (value: any) => void
}

type Choice = { label: string; value: string }
const triggers = ['onInput', 'onFocus', 'onBlur'] as const
const known = new Set([
  'triggerType',
  'format',
  'pattern',
  'required',
  'whitespace',
  'validator',
  'message',
  ...limits,
])
const control = 'min-w-0 w-full rounded-md border bg-background px-2 py-1.5'
const group = 'grid gap-3 rounded-xl border bg-background p-4 min-w-0'
const pair = 'grid gap-3 sm:grid-cols-2'

export const ValidatorSetter = observer(
  defineComponent({
    name: 'DValidatorSetter',
    inheritAttrs: false,
    props: {
      value: { type: null as unknown as PropType<any>, default: undefined },
      onChange: Function as PropType<IValidatorSetterProps['onChange']>,
    },
    setup(props) {
      const id = useId()
      const open = ref(false)
      const rows = shallowRef<Row[]>([])
      const active = ref(0)
      const stale = ref(false)
      const list = ref<HTMLElement>()
      const formatField = ref<HTMLSelectElement>()
      const advanced = ref(false)
      let original: IValidatorSetterProps['value']
      let serial = 0
      const t = messages()
      const formats = () =>
        (GlobalRegistry.getDesignerMessage(
          'SettingComponents.ValidatorSetter.formats',
        ) as Choice[]) ?? []
      const formatName = (value: unknown) =>
        formats().find((f) => f.value === value)?.label ?? String(value)
      const formatLabel = () =>
        String(
          GlobalRegistry.getDesignerMessage(
            'settings.x-validator.format.title',
          ),
        )
      const when = triggers.map((value) => ({ value, label: t(value) }))
      function summary(rule: Rule) {
        return [
          rule.format && formatName(rule.format),
          rule.required && t('required'),
          rule.whitespace && t('whitespace'),
          ...limits.map((key) => rule[key] != null && t(key) + ' ' + rule[key]),
          rule.pattern && t('pattern'),
          rule.validator && t('custom'),
          Object.keys(rule).some((k) => !known.has(k)) && t('preserved'),
        ]
          .filter(Boolean)
          .join(' · ')
      }
      function select(index: number) {
        active.value = index
        const rule = rows.value[index]?.rule
        advanced.value = !!(
          rule?.pattern ||
          rule?.validator ||
          rule?.exclusiveMinimum != null ||
          rule?.exclusiveMaximum != null
        )
        void nextTick(() =>
          list.value
            ?.querySelector('[aria-pressed=true]')
            ?.scrollIntoView?.({ block: 'nearest' }),
        )
      }
      function add() {
        rows.value = [...rows.value, { id: serial++, rule: {}, original: {} }]
        select(rows.value.length - 1)
        void nextTick(() => formatField.value?.focus())
      }
      function start() {
        original = clone(props.value)
        stale.value = false
        rows.value = createRows(original)
        serial = rows.value.length
        if (!serial) add()
        else select(0)
        open.value = true
      }
      function apply() {
        if (rows.value.some((row) => problem(row.rule))) return
        if (!isEqual(props.value, original)) {
          stale.value = true
          return
        }
        props.onChange?.(serialize(rows.value, original))
        open.value = false
      }
      function action(index: number, kind: 'moveUp' | 'moveDown' | 'remove') {
        const remove = kind === 'remove'
        const target = index + (kind === 'moveUp' ? -1 : 1)
        const icon = remove ? Trash2 : kind === 'moveUp' ? ArrowUp : ArrowDown
        return h(
          'button',
          {
            type: 'button',
            'data-validator-action': kind,
            'aria-label': t(kind),
            title: t(kind),
            disabled: !remove && (target < 0 || target >= rows.value.length),
            onClick: () => {
              const next = rows.value.slice()
              const [item] = next.splice(index, 1)
              if (!remove) next.splice(target, 0, item)
              const current = rows.value[active.value]
              rows.value = next
              select(
                remove
                  ? current === item
                    ? Math.max(0, Math.min(index, next.length - 1))
                    : next.indexOf(current)
                  : target,
              )
              void nextTick(() =>
                list.value
                  ?.querySelector<HTMLElement>(
                    next.length
                      ? '[aria-pressed=true]'
                      : '[data-validator-add]',
                  )
                  ?.focus(),
              )
            },
          },
          [h(icon, { size: 15, 'aria-hidden': true })],
        )
      }
      function sidebar() {
        return h(
          'div',
          { ref: list, 'data-validator-list': '', class: group },
          [
            h(
              'div',
              { class: 'flex items-center justify-between gap-2 flex-wrap' },
              [
                h(
                  'h3',
                  { class: 'font-semibold' },
                  t('rules') + ' · ' + rows.value.length,
                ),
                h(
                  Button,
                  { size: 'small', 'data-validator-add': '', onClick: add },
                  () => [
                    h(Plus, { size: 15, 'aria-hidden': true }),
                    t('create'),
                  ],
                ),
              ],
            ),
            ...rows.value.map(({ id, rule }, index) => {
              const issue = problem(rule)
              return h(
                'div',
                {
                  key: id,
                  'data-validator-row': '',
                  class: 'rounded-lg border p-2',
                },
                [
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'grid w-full min-w-0 gap-1 text-left',
                      'aria-pressed': active.value === index,
                      onClick: () => select(index),
                    },
                    [
                      h('strong', t('rule') + ' ' + (index + 1)),
                      h(
                        'span',
                        { class: 'break-words' },
                        summary(rule) || t('emptyRule'),
                      ),
                      issue &&
                        issue !== 'emptyRule' &&
                        h('small', { class: 'text-destructive' }, t(issue)),
                    ],
                  ),
                  h('div', { class: 'flex items-center gap-1 mt-2' }, [
                    h(
                      'small',
                      { class: 'mr-auto' },
                      when.find(
                        (item) =>
                          item.value === (rule.triggerType ?? 'onInput'),
                      )?.label ?? String(rule.triggerType),
                    ),
                    action(index, 'moveUp'),
                    action(index, 'moveDown'),
                    action(index, 'remove'),
                  ]),
                ],
              )
            }),
          ],
        )
      }
      function editor(row: Row) {
        const { rule } = row
        const set = (key: string, value: unknown) => {
          const updated = { ...rule }
          if (value === '' || value === undefined) delete updated[key]
          else updated[key] = value
          rows.value = rows.value.map((item) =>
            item.id === row.id ? { ...item, rule: updated } : item,
          )
        }
        function field(
          key: string,
          label: string,
          element: ReturnType<typeof h>,
        ) {
          return h('div', { class: 'grid min-w-0 gap-1.5' }, [
            h('label', { for: id + key }, label),
            element,
          ])
        }
        function dropdown(
          key: 'triggerType' | 'format',
          label: string,
          items: Choice[],
        ) {
          const value = String(
            rule[key] ?? (key === 'triggerType' ? 'onInput' : ''),
          )
          const choices = items.some((item) => item.value === value)
            ? items
            : [...items, { label: value, value }]
          return field(
            key,
            label,
            h(
              'select',
              {
                id: id + key,
                ref: key === 'format' ? formatField : undefined,
                class: control,
                value,
                onChange: (e: Event) =>
                  set(key, (e.target as HTMLSelectElement).value),
              },
              choices.map((item) =>
                h('option', { value: item.value }, item.label),
              ),
            ),
          )
        }
        function check(key: 'required' | 'whitespace') {
          return h('label', { class: 'flex gap-2 items-center' }, [
            h('input', {
              type: 'checkbox',
              checked: rule[key] === true,
              onChange: (e: Event) =>
                set(key, (e.target as HTMLInputElement).checked || undefined),
            }),
            t(key),
          ])
        }
        function number(key: (typeof limits)[number]) {
          return field(
            key,
            t(key),
            h('input', {
              type: 'number',
              step: key === 'len' ? 1 : 'any',
              min: key === 'len' ? 0 : undefined,
              id: id + key,
              class: control,
              placeholder: '—',
              value: rule[key],
              onInput: (e: Event) => {
                const input = e.target as HTMLInputElement
                set(key, input.value === '' ? undefined : input.valueAsNumber)
              },
            }),
          )
        }
        const custom = rule.validator
        const issue = problem(rule)
        return h(
          'div',
          {
            key: row.id,
            'data-validator-editor': '',
            class: 'grid gap-3 min-w-0',
          },
          [
            h('section', { class: group }, [
              h(
                'h3',
                { class: 'font-semibold' },
                t('rule') + ' ' + (active.value + 1) + ' · ' + t('checks'),
              ),
              h('div', { class: pair }, [
                dropdown('format', formatLabel(), [
                  { label: t('none'), value: '' },
                  ...formats(),
                ]),
                dropdown('triggerType', t('when'), when),
              ]),
              h('div', { class: 'flex flex-wrap gap-3' }, [
                check('required'),
                check('whitespace'),
              ]),
              field(
                'message',
                t('feedback'),
                h('textarea', {
                  id: id + 'message',
                  class: control,
                  rows: 2,
                  placeholder: t('automatic'),
                  value: rule.message,
                  onInput: (e: Event) =>
                    set('message', (e.target as HTMLTextAreaElement).value),
                }),
              ),
            ]),
            h('section', { class: group }, [
              h('h3', { class: 'font-semibold' }, t('limits')),
              h(
                'p',
                { class: 'text-xs text-muted-foreground' },
                t('limitsHelp'),
              ),
              h('div', { class: 'grid gap-2 sm:grid-cols-3' }, [
                number('min'),
                number('max'),
                number('len'),
              ]),
            ]),
            h('section', { class: group }, [
              h(
                'button',
                {
                  type: 'button',
                  'data-validator-advanced': '',
                  'aria-expanded': advanced.value,
                  class: 'flex items-center justify-between font-semibold',
                  onClick: () => {
                    advanced.value = !advanced.value
                  },
                },
                [
                  t('advanced'),
                  h(ChevronRight, { size: 16, 'aria-hidden': true }),
                ],
              ),
              advanced.value && [
                h('div', { class: pair }, [
                  number('exclusiveMinimum'),
                  number('exclusiveMaximum'),
                ]),
                field(
                  'pattern',
                  t('pattern'),
                  h('input', {
                    id: id + 'pattern',
                    class: control,
                    placeholder: '^[A-Z]{2}[0-9]{4}$',
                    value:
                      rule.pattern instanceof RegExp
                        ? rule.pattern.source
                        : rule.pattern,
                    readOnly: rule.pattern instanceof RegExp,
                    onInput: (e: Event) =>
                      set('pattern', (e.target as HTMLInputElement).value),
                  }),
                ),
                h('strong', t('custom')),
                typeof custom === 'function'
                  ? h('p', t('preserved'))
                  : [
                      h(
                        'p',
                        { class: 'text-xs text-muted-foreground' },
                        t('codeHint'),
                      ),
                      h(MonacoInput, {
                        language: 'javascript.expression',
                        height: 120,
                        rawDraft: true,
                        options: {
                          automaticLayout: true,
                          ariaLabel: t('custom'),
                        },
                        value: String(custom ?? '').replace(
                          /^\{\{([\s\S]*)\}\}$/,
                          '$1',
                        ),
                        onChange: (text: string) =>
                          set(
                            'validator',
                            text.trim() ? '{{' + text + '}}' : undefined,
                          ),
                      }),
                    ],
              ],
            ]),
            issue &&
              issue !== 'emptyRule' &&
              h('p', { role: 'alert' }, t(issue)),
          ],
        )
      }
      return () => {
        const source = createRows(props.value)
        const quick = typeof props.value === 'string' || !source.length
        const info = source
          .map((row) => summary(row.rule))
          .filter(Boolean)
          .join(' · ')
        return h(
          'div',
          { 'data-validator-setter': '', class: 'grid gap-2 min-w-0' },
          [
            quick &&
              h('div', { class: 'flex items-center gap-2' }, [
                h('label', { for: id + 'quick' }, t('quick')),
                h(Select, {
                  id: id + 'quick',
                  'aria-label': t('quick'),
                  value: typeof props.value === 'string' ? props.value : '',
                  options: [{ label: t('none'), value: '' }, ...formats()],
                  onChange: (value) => props.onChange?.(value || []),
                }),
              ]),
            h(
              Dialog,
              {
                'data-validator-dialog': '',
                title: t('title'),
                description: t('help'),
                width: 940,
                style: {
                  maxWidth: '96vw',
                  maxHeight: '94dvh',
                  overflowY: 'auto',
                },
                open: open.value,
                'onUpdate:open': (value: boolean) => {
                  if (value) start()
                  else open.value = false
                },
              },
              {
                trigger: () =>
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-validator-trigger': '',
                      class:
                        'flex items-center gap-2 rounded-lg border p-2 text-left min-w-0',
                    },
                    [
                      h(ShieldCheck, { 'aria-hidden': true, size: 18 }),
                      h('span', { class: 'grid min-w-0 gap-1' }, [
                        h('strong', t(source.length ? 'manage' : 'create')),
                        h(
                          'small',
                          { class: 'truncate', title: info },
                          info || t('hint'),
                        ),
                      ]),
                      source.length > 0 &&
                        h(
                          'span',
                          { 'data-validator-count': '' },
                          source.length,
                        ),
                      h(ChevronRight, { 'aria-hidden': true, size: 16 }),
                    ],
                  ),
                default: () =>
                  open.value &&
                  h(
                    'div',
                    {
                      'data-validator-layout': '',
                      class: 'grid gap-3 md:grid-cols-[1fr_2fr]',
                    },
                    [
                      sidebar(),
                      rows.value.length
                        ? editor(rows.value[active.value])
                        : h('p', { class: group }, t('empty')),
                    ],
                  ),
                footer: () => [
                  stale.value && h('p', { role: 'alert' }, t('stale')),
                  h(
                    Button,
                    {
                      onClick: () => {
                        open.value = false
                      },
                    },
                    () => t('cancel'),
                  ),
                  h(
                    Button,
                    {
                      type: 'primary',
                      disabled:
                        stale.value ||
                        rows.value.some((item) => !!problem(item.rule)),
                      onClick: apply,
                    },
                    () => t('apply'),
                  ),
                ],
              },
            ),
          ],
        )
      }
    },
  }) as any,
)
