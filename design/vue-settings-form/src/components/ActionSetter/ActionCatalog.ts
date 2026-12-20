import { defineComponent, h, ref, type PropType } from 'vue'
import { groups, type CatalogContext, type Kind } from './catalog'

export const ActionCatalog = defineComponent({
  name: 'ActionCatalog',
  props: {
    context: { type: Object as PropType<CatalogContext>, required: true },
    locale: { type: String, default: 'en' },
  },
  emits: { choose: (kind: Kind) => typeof kind === 'string' },
  setup(props, { emit }) {
    const search = ref('')
    const category = ref('')
    return () => {
      const i = props.locale.startsWith('fr')
        ? 1
        : props.locale.startsWith('es')
          ? 2
          : 0
      const t = (en: string, fr: string, es: string) => [en, fr, es][i]
      const categories = groups(props.context, i, search.value)
      const visible = categories.filter(
        (group) =>
          group.items.length &&
          (!category.value || group.key === category.value),
      )
      const count = visible.reduce((n, g) => n + g.items.length, 0)
      const input =
        'min-w-0 w-full rounded-lg border bg-background px-2 py-2 text-xs'
      return h(
        'div',
        { 'data-action-catalog': '', class: 'grid min-w-0 gap-2 text-xs' },
        [
          h('label', [
            t('Search actions', 'Rechercher une action', 'Buscar acciones'),
            h('input', {
              type: 'search',
              class: input,
              placeholder: t(
                'e.g. API, approval…',
                'Ex. API, approbation…',
                'Ej. API, aprobación…',
              ),
              value: search.value,
              onInput: (e: Event) => {
                search.value = (e.target as HTMLInputElement).value
              },
              onKeydown: (e: KeyboardEvent) => {
                if (e.key === 'Enter') e.preventDefault()
              },
            }),
          ]),
          h('label', [
            t('Category', 'Catégorie', 'Categoría'),
            h(
              'select',
              {
                class: input,
                value: category.value,
                onChange: (e: Event) => {
                  category.value = (e.target as HTMLSelectElement).value
                },
              },
              [
                h(
                  'option',
                  { value: '' },
                  t(
                    'All categories',
                    'Toutes les catégories',
                    'Todas las categorías',
                  ),
                ),
                ...categories.map((g) =>
                  h('option', { value: g.key, key: g.key }, g.label),
                ),
              ],
            ),
          ]),
          h(
            'small',
            { role: 'status' },
            count
              ? t('Results', 'Résultats', 'Resultados') + ' · ' + count
              : t(
                  'No matching action',
                  'Aucune action trouvée',
                  'Ninguna acción encontrada',
                ),
          ),
          h(
            'div',
            {
              class: 'grid min-w-0 gap-3 overflow-y-auto p-1',
              style: { maxHeight: 'min(24rem,45vh)' },
            },
            visible.map((group) =>
              h(
                'div',
                { key: group.key, role: 'group', 'aria-label': group.label },
                [
                  h(
                    'strong',
                    { class: 'mb-1 block text-xs text-muted-foreground' },
                    group.label,
                  ),
                  h(
                    'div',
                    { class: 'fv-actions-add grid gap-1' },
                    group.items.map((item) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          key: item.kind,
                          'data-action-add': item.kind,
                          disabled: !!item.reason,
                          class:
                            'grid min-w-0 gap-1 rounded-lg border p-2 text-start text-xs enabled:hover:bg-muted disabled:cursor-not-allowed',
                          onClick: () => {
                            if (!item.reason) emit('choose', item.kind)
                          },
                        },
                        [
                          h('span', item.label),
                          item.reason &&
                            h(
                              'small',
                              { class: 'text-muted-foreground' },
                              item.reason,
                            ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      )
    }
  },
})
