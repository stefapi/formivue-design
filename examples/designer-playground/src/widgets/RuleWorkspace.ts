import { defineComponent, h, nextTick, ref, type PropType } from 'vue'
import { RuleBuilder, type RuleField } from '@formivue-design/rule-builder'
import type { RuleDocument } from '@formivue/rules'
import { exampleLanguage, message } from '../../../shared/language'
import { normalize } from './palette-search'
import '../rules.css'

export const RuleWorkspace = defineComponent({
  props: {
    fields: { type: Array as PropType<RuleField[]>, required: true },
    modelValue: { type: Object as PropType<RuleDocument>, required: true },
    selected: String,
  },
  emits: ['select', 'update:modelValue'],
  setup(props, { emit }) {
    const query = ref('')
    const root = ref<HTMLElement>()
    function select(id?: string, editing = false) {
      emit('select', id)
      nextTick(() => {
        const editor = root.value?.querySelector<HTMLElement>(
          '.fv-rule-heading > input, .fv-rule-builder > .fv-row > button',
        )
        if (editing) editor?.focus({ preventScroll: true })
        root.value
          ?.querySelector<HTMLElement>('[aria-current=true]')
          ?.scrollIntoView?.({ block: 'nearest' })
        editor?.scrollIntoView?.({ block: 'nearest' })
      })
    }
    return () => {
      const { rules } = props.modelValue
      const current = rules.find((r) => r.id === props.selected) ?? rules[0]
      const fields = new Map(
        props.fields.map((f) => [f.path, f.label || f.path]),
      )
      const term = normalize(query.value)
      const entries = rules.flatMap((rule, index) => {
        const targets = Array.from(
          new Set(
            [...rule.then, ...(rule.else ?? [])].map((action) => action.target),
          ),
        )
        const title = rule.name || rule.id
        const caption = targets
          .map((path) => fields.get(path) || path)
          .join(', ')
        if (
          term &&
          !normalize([title, rule.id, caption, ...targets].join(' ')).includes(
            term,
          )
        )
          return []
        const status = message(
          rule.enabled === false
            ? ['Disabled', 'Désactivée', 'Desactivada']
            : rule.mode === 'manual'
              ? ['Action only', 'Par action uniquement', 'Solo por acción']
              : ['Enabled', 'Activée', 'Activa'],
        )
        return [{ rule, index, title, caption, status }]
      })
      const title = message([
        'Business rules',
        'Règles métier',
        'Reglas de negocio',
      ])
      const search = message([
        'Name or target field',
        'Nom ou champ cible',
        'Nombre o campo de destino',
      ])
      return h('div', { ref: root, class: 'rule-workspace' }, [
        rules.length
          ? h('nav', { class: 'rule-list', 'aria-label': title }, [
              h('h3', [title, h('span', rules.length)]),
              h('input', {
                type: 'search',
                placeholder: search,
                'aria-label': search,
                value: query.value,
                onInput: (e: Event) => {
                  query.value = (e.target as HTMLInputElement).value
                },
                onKeydown: (e: KeyboardEvent) => {
                  if (e.isComposing) return
                  if (e.key === 'Escape' && query.value) {
                    e.preventDefault()
                    query.value = ''
                  }
                  if (e.key === 'Enter' && entries.length) {
                    e.preventDefault()
                    select(entries[0].rule.id, true)
                  }
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    root.value
                      ?.querySelector<HTMLButtonElement>('.rule-list button')
                      ?.focus()
                  }
                },
              }),
              h(
                'div',
                {
                  class: 'rule-links',
                  onKeydown: (event: KeyboardEvent) => {
                    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
                    event.preventDefault()
                    const buttons = Array.from(
                      (event.currentTarget as HTMLElement).querySelectorAll(
                        'button',
                      ),
                    )
                    const next =
                      buttons.indexOf(event.target as HTMLButtonElement) +
                      (event.key === 'ArrowDown' ? 1 : -1)
                    if (next < 0) root.value?.querySelector('input')?.focus()
                    else buttons[next]?.focus()
                  },
                },
                entries.length
                  ? entries.map(({ rule, index, title, caption, status }) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          key: rule.id,
                          'aria-current': rule === current ? 'true' : undefined,
                          onClick: () => select(rule.id),
                        },
                        [
                          h('span', { class: 'rule-number' }, index + 1),
                          h('span', { class: 'rule-label' }, [
                            h('strong', title),
                            h('small', caption),
                          ]),
                          h(
                            'span',
                            {
                              class: 'rule-state',
                              'data-enabled': rule.enabled !== false,
                              title: status,
                            },
                            [h('span', { class: 'sr-only' }, status)],
                          ),
                        ],
                      ),
                    )
                  : [
                      h(
                        'p',
                        { role: 'status' },
                        message([
                          'No matching rules',
                          'Aucune règle trouvée',
                          'Sin resultados',
                        ]),
                      ),
                    ],
              ),
            ])
          : null,
        h('div', { class: 'rule-editor' }, [
          !current && props.fields.length > 0
            ? h('div', { class: 'rule-empty' }, [
                h(
                  'h3',
                  message([
                    'Create your first rule',
                    'Créez votre première règle',
                    'Crea tu primera regla',
                  ]),
                ),
                h(
                  'p',
                  message([
                    'Choose a condition and the actions to run when it is met.',
                    'Choisissez une condition et les actions à exécuter quand elle est remplie.',
                    'Elige una condición y las acciones que se ejecutarán cuando se cumpla.',
                  ]),
                ),
              ])
            : null,
          h(RuleBuilder, {
            fields: props.fields,
            locale: exampleLanguage.value,
            modelValue: props.modelValue,
            activeRuleId: current?.id,
            'onUpdate:modelValue': (doc: RuleDocument) => {
              // Keep the entire document intact when editing just one rule.
              emit('update:modelValue', doc)
              if (doc.rules.length !== rules.length) {
                query.value = ''
                const index =
                  doc.rules.length > rules.length
                    ? doc.rules.length - 1
                    : Math.min(rules.indexOf(current), doc.rules.length - 1)
                select(doc.rules[index]?.id, true)
              }
            },
          }),
        ]),
      ])
    }
  },
})
