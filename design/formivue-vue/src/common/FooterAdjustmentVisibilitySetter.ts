import { defineComponent, h, markRaw } from 'vue'
import { arrayMessage } from './runtime'

const labels = {
  en: {
    title: 'Rounding adjustment display',
    inherit: 'Table setting',
    show: 'Show',
    hide: 'Hide',
  },
  fr: {
    title: 'Affichage de l’ajustement d’arrondi',
    inherit: 'Réglage du tableau',
    show: 'Afficher',
    hide: 'Masquer',
  },
  es: {
    title: 'Visibilidad del ajuste de redondeo',
    inherit: 'Ajuste de la tabla',
    show: 'Mostrar',
    hide: 'Ocultar',
  },
}

export const FooterAdjustmentVisibilitySetter = markRaw(
  defineComponent({
    name: 'FooterAdjustmentVisibilitySetter',
    inheritAttrs: false,
    props: {
      value: { type: Boolean, default: undefined },
      tableDefault: Boolean,
    },
    emits: ['change'],
    setup(props, { emit }) {
      return () => {
        const locale = arrayMessage('locale')?.slice(0, 2)
        const t = labels[locale === 'fr' || locale === 'es' ? locale : 'en']
        return h('label', { class: 'grid gap-1 w-full text-sm' }, [
          t.title,
          h(
            'select',
            {
              class: 'min-w-0 w-full rounded border bg-background p-1',
              'aria-label': t.title,
              value:
                props.value === undefined ? '' : props.value ? 'show' : 'hide',
              onChange: (event: Event) => {
                const choice = (event.target as HTMLSelectElement).value
                emit('change', choice === '' ? undefined : choice === 'show')
              },
            },
            [
              h(
                'option',
                { value: '' },
                t.inherit + ' · ' + (props.tableDefault ? t.show : t.hide),
              ),
              h('option', { value: 'show' }, t.show),
              h('option', { value: 'hide' }, t.hide),
            ],
          ),
        ])
      }
    },
  }),
)
