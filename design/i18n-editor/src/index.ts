import {
  computed,
  defineAsyncComponent,
  defineComponent,
  h,
  nextTick,
  ref,
  type PropType,
} from 'vue'
import {
  createTranslationEditor,
  type TranslationEditorOptions,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'
import { messages } from './messages'

export * from './draft'
export * from './origin'

const TranslationDialog = defineAsyncComponent(() => import('./dialog'))

export const QuickTranslationEditor = defineComponent({
  name: 'QuickTranslationEditor',
  props: {
    takeFocus: Function as PropType<() => string | undefined>,
    commit: Function as PropType<(value: TranslationTarget['node']) => void>,
    target: { type: Object as PropType<TranslationTarget>, required: true },
    options: {
      type: Object as PropType<TranslationEditorOptions>,
      required: true,
    },
    label: { type: String, required: true },
    language: { type: String, default: 'en' },
    multiline: Boolean,
  },
  emits: {
    apply: (owner: TranslationTarget['node']) => !!owner,
    cancel: () => true,
  },
  setup(props, { emit, slots }) {
    const editor = computed(() =>
      createTranslationEditor(props.target, props.options),
    )
    const locale = !editor.value.disabledReason && props.takeFocus?.()
    const open = ref(!!locale)
    const trigger = ref<HTMLButtonElement>()
    function close() {
      open.value = false
      nextTick(() => trigger.value?.focus())
    }
    return () => {
      const t = messages(props.language)
      const title = t('Translate', 'Traduire', 'Traducir') + ' · ' + props.label
      const { entries, disabledReason } = editor.value
      const count = entries.filter((row) => row.mode === 'override').length
      const reason =
        disabledReason &&
        {
          unconfigured: t(
            'Configure form languages first',
            'Configurez les langues du formulaire',
            'Configure los idiomas del formulario',
          ),
          binding: t('Data binding', 'Liaison de données', 'Vínculo de datos'),
          reserved: t(
            'Reserved for data binding',
            'Réservé aux liaisons de données',
            'Reservado para datos',
          ),
          reaction: t(
            'Set by a reaction',
            'Défini par une réaction',
            'Definido por una reacción',
          ),
          connector: t(
            'Set by a connector',
            'Défini par un connecteur',
            'Definido por un conector',
          ),
          expression: t('Calculated text', 'Texte calculé', 'Texto calculado'),
          'non-text': t(
            'Non-text value',
            'Valeur non textuelle',
            'Valor no textual',
          ),
        }[disabledReason]
      const progress = count + '/' + entries.length
      return [
        h(
          'button',
          {
            ref: trigger,
            type: 'button',
            'aria-haspopup': 'dialog',
            'aria-expanded': open.value,
            'aria-label': reason ? title + ' · ' + reason : title,
            title: reason || title + ' · ' + progress,
            'data-translation-disabled': disabledReason,
            disabled: !!disabledReason,
            tabindex: open.value ? -1 : undefined,
            class:
              'inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50',
            onClick: () => {
              open.value = true
            },
          },
          slots.default?.({ progress, reason }) ?? [
            t('Translate', 'Traduire', 'Traducir'),
            h('span', { class: 'text-muted-foreground' }, progress),
          ],
        ),
        open.value &&
          h(TranslationDialog, {
            ...props,
            initialLocale: locale || undefined,
            title,
            onApply: (owner: TranslationTarget['node']) => {
              close()
              emit('apply', owner)
            },
            onCancel: () => {
              close()
              emit('cancel')
            },
          }),
      ]
    }
  },
})
export * from './matrix'

export type { TranslationEditorOptions } from '@formivue-design/formivue-transformer'
