import { defineComponent, h, type PropType } from 'vue'
import type { TranslationOrigin } from '@formivue-design/formivue-transformer'
import { messages } from './messages'

export const TranslationOriginView = defineComponent({
  props: {
    origin: { type: Object as PropType<TranslationOrigin>, required: true },
    locale: { type: String, required: true },
    language: { type: String, required: true },
    openDefinition: Function as PropType<(pointer: string) => void>,
    locked: Boolean,
  },
  setup(props) {
    return () => {
      const t = messages(props.language)
      const { owner, text, locale, route, pointer, external } = props.origin
      const labels = [
        owner === 'model'
          ? t('Data model', 'Modèle de données', 'Modelo de datos')
          : 'UI',
        ...(route?.map((step) =>
          step === 'reference'
            ? t('Reference', 'Référence', 'Referencia')
            : 'allOf',
        ) ?? []),
        locale
          ? locale !== props.locale
            ? t('Fallback', 'Repli', 'Respaldo') + ' · ' + locale
            : locale
          : t('Source', 'Source', 'Origen'),
        external &&
          t(
            'External · read only',
            'Externe · lecture seule',
            'Externo · solo lectura',
          ),
      ].filter(Boolean)
      return h(
        'div',
        {
          'data-translation-origin': owner,
          class:
            'grid min-w-0 gap-1 rounded-md bg-muted/60 px-2.5 py-2 text-sm',
        },
        [
          h(
            'div',
            { class: 'text-xs font-medium text-muted-foreground' },
            labels.join(' · '),
          ),
          h(
            'div',
            {
              dir: 'auto',
              lang: locale,
              class: 'whitespace-pre-wrap break-words',
            },
            text === undefined
              ? t('No text', 'Aucun texte', 'Sin texto')
              : text === ''
                ? t('Hidden', 'Masqué', 'Oculto')
                : text,
          ),
          pointer !== undefined &&
            h(
              'code',
              { dir: 'ltr', class: 'break-all text-xs text-muted-foreground' },
              (external ?? 'data.schema.json') + '#' + pointer,
            ),
          pointer !== undefined &&
            !external &&
            props.openDefinition &&
            h(
              'button',
              {
                type: 'button',
                disabled: props.locked,
                class:
                  'justify-self-start text-xs font-medium text-primary underline underline-offset-2 disabled:opacity-50',
                title: props.locked
                  ? t(
                      'Apply or reset your changes first',
                      'Appliquez ou réinitialisez vos modifications',
                      'Aplique o restablezca los cambios',
                    )
                  : undefined,
                onClick: () => props.openDefinition(pointer),
              },
              t('Open definition', 'Ouvrir la définition', 'Abrir definición'),
            ),
        ],
      )
    }
  },
})
