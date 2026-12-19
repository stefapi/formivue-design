import { defineComponent, h, ref, type PropType } from 'vue'
import {
  useSourceEditor,
  type LoadMonaco,
} from '@formivue-design/structure-editor/vue'
export type { LoadMonaco } from '@formivue-design/structure-editor/vue'
import type { ConnectorField } from './index'
import { translate } from './headers'
export const BodyCode = defineComponent({
  props: {
    source: { type: String, required: true },
    error: String,
    restore: String,
    locale: String,
    fields: {
      type: Array as PropType<readonly ConnectorField[]>,
      required: true,
    },
    loadMonaco: Function as PropType<LoadMonaco>,
    onEdit: {
      type: Function as PropType<(value: string) => void>,
      required: true,
    },
    onFormat: { type: Function as PropType<() => void>, required: true },
  },
  setup(props) {
    const prefix = ref('')
    const active = ref(0)

    const { selection, replace, render } = useSourceEditor(props, {
      toolbarClass: 'fv-body-toolbar',
      suggest,
      clear: () => {
        prefix.value = ''
      },
    })
    function suggest(value: string) {
      const start = selection()[0]
      prefix.value =
        value.slice(0, start).match(/\{\{[@$\p{L}\p{N}_.-]*$/u)?.[0] ?? ''
      active.value = 0
    }
    function insert(path: string) {
      let [start, end] = selection()
      const before = props.source.slice(0, start)
      const part = before.match(/\{\{[@$\p{L}\p{N}_.-]*$/u)?.[0]
      if (part) {
        start -= part.length
        end += props.source.slice(end).match(/^[@$\p{L}\p{N}_.-]*\}{0,2}/u)![0]
          .length
      }
      const quoted = props.source[start - 1] === '"'
      const value =
        (quoted ? '' : '"') +
        '{{' +
        path +
        '}}' +
        (quoted && props.source[end] === '"' ? '' : '"')

      replace(start, end, value)
      prefix.value = ''
    }
    return () => {
      const t = translate(props.locale)

      const relative = prefix.value.startsWith('{{@')
      const suggestions = relative
        ? [
            { path: '@' },
            ...[...new Set(props.fields.flatMap((f) => f.rowPaths ?? []))].map(
              (p) => ({ path: '@.' + p }),
            ),
          ]
        : props.fields
      const matches = prefix.value
        ? suggestions
            .filter((f) =>
              f.path
                .toLowerCase()
                .startsWith(prefix.value.slice(2).toLowerCase()),
            )
            .slice(0, 8)
        : []
      function onKeydown(e: KeyboardEvent) {
        if (!matches.length) return
        if (e.key === 'Escape') {
          prefix.value = ''
          e.stopPropagation()
          return
        }
        if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          e.stopPropagation()
          if (e.key === 'Enter')
            insert(matches[active.value % matches.length].path)
          else
            active.value =
              (active.value +
                (e.key === 'ArrowDown' ? 1 : -1) +
                matches.length) %
              matches.length
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
          prefix.value = ''
      }
      return h('div', { class: 'fv-body-code' }, [
        ...render(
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
                if (el.value) insert(el.value)
                el.value = ''
              },
            },
            [
              h('option', { value: '' }, '+ Variable'),
              ...props.fields.map((f) =>
                h(
                  'option',
                  { value: f.path },
                  f.label ? f.label + ' · ' + f.path : f.path,
                ),
              ),
            ],
          ),

          onKeydown,
        ),
        matches.length > 0 &&
          h(
            'div',
            { class: 'fv-body-completions' },
            matches.map((f, i) =>
              h(
                'button',
                {
                  type: 'button',
                  'data-active': i === active.value,
                  onClick: () => insert(f.path),
                },
                f.path,
              ),
            ),
          ),
        h('details', { class: 'fv-body-guide' }, [
          h(
            'summary',
            t(
              'Lists, formulas and conditions',
              'Listes, formules et conditions',
              'Listas, fórmulas y condiciones',
            ),
          ),
          h(
            'pre',
            JSON.stringify(
              {
                $map: [
                  '{{' +
                    (props.fields.find((f) => f.type === 'array')?.path ??
                      'lines') +
                    '}}',
                  {
                    $if: [
                      'gt',
                      '{{@.qty}}',
                      0,
                      { $formula: ['multiply', '{{@.qty}}', '{{@.price}}'] },
                    ],
                  },
                ],
              },
              null,
              2,
            ),
          ),
          h(
            'p',
            t(
              'Use {{@}} for the row. The optional fifth argument of $if replaces an omitted value.',
              'Utilisez {{@}} pour la ligne entière. Le 5ᵉ argument de $if remplace la valeur en cas de condition fausse. Sans lui, elle est omise.',
              'Usa {{@}} para la fila. El quinto argumento de $if sustituye el valor omitido.',
            ),
          ),
          h(
            'code',
            'add · subtract · multiply · divide / eq · ne · lt · lte · gt · gte',
          ),
        ]),
        h(
          'small',
          t(
            'Type {{ and select a field. Example · "{{order.total}}"',
            'Tapez {{ et choisissez un champ. Exemple · "{{commande.total}}"',
            'Escribe {{ y elige un campo. Ejemplo · "{{pedido.total}}"',
          ),
        ),
      ])
    }
  },
})
