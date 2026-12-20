import { computed, defineComponent, h, ref, useId, type PropType } from 'vue'
import { Button, Dialog } from '@formivue-design/vue-ui'
import { TranslationOriginView } from './origin'
import {
  translationPreview,
  type TranslationEditorOptions,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'
import { createTranslationDraft, type TranslationMode } from './draft'
import { messages } from './messages'

const control =
  'min-w-0 rounded-md border border-border bg-background px-2.5 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary'

export default defineComponent({
  name: 'TranslationDialog',
  inheritAttrs: false,
  props: {
    initialLocale: String,
    commit: Function as PropType<(value: TranslationTarget['node']) => void>,
    target: { type: Object as PropType<TranslationTarget>, required: true },
    options: {
      type: Object as PropType<TranslationEditorOptions>,
      required: true,
    },
    title: { type: String, required: true },
    language: { type: String, required: true },
    multiline: Boolean,
  },
  emits: ['apply', 'cancel'],
  setup(props, { emit }) {
    const id = useId()
    const draft = createTranslationDraft(props.target, props.options)
    const preview = computed(() => {
      try {
        // A host can resolve the model lazily by compiling the current canvas.
        const options = { ...props.options }
        return {
          resolve: translationPreview(props.target, options),
          openDefinition: options.model?.openDefinition,
        }
      } catch {
        return undefined
      }
    })
    const origins = computed(() => preview.value?.resolve(draft.rows))
    const rejected = ref(false)
    const failed = ref(false)
    const inputs: (HTMLInputElement | HTMLTextAreaElement)[] = []
    function focusNext(index: number, step: number) {
      for (let i = index + step; i >= 0 && i < inputs.length; i += step) {
        if (inputs[i] && !inputs[i].disabled) {
          inputs[i].focus()
          return true
        }
      }
      return false
    }
    const t = messages(props.language)
    const names =
      typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(props.language, { type: 'language' })
        : undefined
    const modes: Record<TranslationMode, string> = {
      inherit: t('Inherit', 'Hériter', 'Heredar'),
      override: t('Customize', 'Personnaliser', 'Personalizar'),
      hide: t('Hide', 'Masquer', 'Ocultar'),
    }
    function apply() {
      if (failed.value || !draft.canApply.value) return
      let owner: TranslationTarget['node']
      try {
        owner = draft.apply(props.target, props.options)
      } catch {
        failed.value = true
        return
      }
      try {
        props.commit?.(owner)
      } catch {
        rejected.value = true
        return
      }
      emit('apply', owner)
    }
    function keyboard(event: KeyboardEvent) {
      if (event.isComposing) return
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault()
        event.stopPropagation()
        apply()
      } else if (
        event.key === 'Enter' &&
        event.target instanceof HTMLInputElement
      ) {
        event.preventDefault()
        focusNext(inputs.indexOf(event.target), event.shiftKey ? -1 : 1)
      }
    }
    function row(
      { locale, mode, text }: (typeof draft.rows)[number],
      i: number,
    ) {
      const key = id + '-' + i
      const issue = draft.issues.value[locale]
      const origin = origins.value?.[i]
      const name = names?.of(new Intl.Locale(locale).baseName) ?? locale
      return h(
        'div',
        {
          key: locale,
          'data-translation-mode': mode,
          class: 'grid gap-2 border-b border-border py-3 last:border-0',
        },
        [
          h(
            'div',
            { class: 'flex flex-wrap items-center justify-between gap-2' },
            [
              h(
                'label',
                {
                  for: key,
                  class: 'flex flex-wrap items-center gap-2 font-medium',
                },
                [
                  name,
                  h(
                    'code',
                    {
                      class:
                        'rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground',
                    },
                    locale,
                  ),
                ],
              ),
              h(
                'select',
                {
                  class: control,
                  value: mode,
                  'aria-label': t('Mode', 'Mode', 'Modo') + ' · ' + locale,
                  onChange: (event: Event) =>
                    draft.setMode(
                      locale,
                      (event.target as HTMLSelectElement)
                        .value as TranslationMode,
                    ),
                },
                Object.entries(modes).map(([value, label]) =>
                  h('option', { value }, label),
                ),
              ),
            ],
          ),
          h(props.multiline ? 'textarea' : 'input', {
            id: key,
            ref: (element) => {
              inputs[i] = element as HTMLInputElement | HTMLTextAreaElement
            },
            class:
              control +
              ' w-full disabled:bg-muted aria-invalid:border-destructive',
            lang: locale,
            dir: 'auto',
            rows: props.multiline ? 3 : undefined,
            value: mode === 'override' ? text : '',
            disabled: mode === 'hide',
            placeholder:
              mode === 'hide'
                ? t('Hidden', 'Masqué', 'Oculto')
                : mode === 'inherit'
                  ? t(
                      'Type to customize',
                      'Saisir pour personnaliser',
                      'Escriba para personalizar',
                    )
                  : '',
            'aria-invalid': !!issue,
            'aria-describedby': issue ? key + '-error' : key + '-origin',
            onInput: (event: Event) =>
              draft.setText(locale, (event.target as HTMLInputElement).value),
          }),
          !issue &&
            h(
              'div',
              { id: key + '-origin', 'aria-live': 'polite' },
              origin
                ? [
                    h(TranslationOriginView, {
                      origin,
                      locale,
                      language: props.language,
                      locked: draft.dirty.value,
                      openDefinition:
                        preview.value?.openDefinition &&
                        ((pointer: string) => {
                          const open = preview.value?.openDefinition
                          emit('cancel')
                          open?.(pointer)
                        }),
                    }),
                  ]
                : t(
                    'Preview unavailable',
                    'Aperçu indisponible',
                    'Vista previa no disponible',
                  ),
            ),
          issue &&
            h(
              'p',
              {
                id: key + '-error',
                role: 'alert',
                class: 'text-xs text-destructive',
              },
              issue === 'empty'
                ? t(
                    'Enter text or choose Inherit or Hide.',
                    'Saisissez un texte ou choisissez Hériter ou Masquer.',
                    'Escriba un texto o elija Heredar u Ocultar.',
                  )
                : t(
                    'Expressions are not allowed.',
                    'Les expressions sont interdites.',
                    'No se admiten expresiones.',
                  ),
            ),
        ],
      )
    }
    return () =>
      h(
        Dialog,
        {
          'data-translation-dialog': 'quick',
          open: true,
          title: props.title,
          width: 560,
          style: { maxWidth: '94vw', maxHeight: '92dvh', overflowY: 'auto' },
          onOpenAutoFocus: (event: Event) => {
            const input = inputs.find(
              (item) => item?.lang === props.initialLocale,
            )
            if (input) {
              event.preventDefault()
              const control = input.disabled
                ? input.parentElement?.querySelector('select')
                : input
              control?.focus()
            } else if (focusNext(-1, 1)) event.preventDefault()
          },
          onCancel: () => emit('cancel'),
          onKeydown: keyboard,
        },
        {
          default: () => [
            h(
              'div',
              {
                'data-translation-source': '',
                class: 'mt-2 rounded-lg bg-muted p-3',
              },
              [
                h(
                  'span',
                  { class: 'text-xs font-medium text-muted-foreground' },
                  t('Source text', 'Texte source', 'Texto original'),
                ),
                h(
                  'p',
                  {
                    dir: 'auto',
                    class:
                      'max-h-24 overflow-auto whitespace-pre-wrap break-words',
                  },
                  draft.source ?? '—',
                ),
              ],
            ),
            h(
              'div',
              {
                'data-translation-fields': '',
                class: 'max-h-[48dvh] overflow-y-auto px-1',
              },
              draft.rows.map(row),
            ),
            rejected.value &&
              h(
                'p',
                { role: 'alert', class: 'text-destructive' },
                t(
                  'Changes not applied. Resolve pending drafts and check the canvas.',
                  'Modifications non appliquées. Résolvez les brouillons en attente et vérifiez le canevas.',
                  'Cambios sin aplicar. Resuelva los borradores pendientes y revise el lienzo.',
                ),
              ),
            failed.value &&
              h(
                'p',
                { role: 'alert', class: 'text-destructive' },
                t(
                  'The property changed. Reopen the editor.',
                  'La propriété a changé. Rouvrez l’éditeur.',
                  'La propiedad cambió. Vuelva a abrir el editor.',
                ),
              ),
          ],
          footer: () => [
            h(
              Button,
              {
                type: 'text',
                class: 'mr-auto',
                disabled: !draft.dirty.value,
                onClick: draft.reset,
              },
              () => t('Reset', 'Réinitialiser', 'Restablecer'),
            ),
            h(Button, { onClick: () => emit('cancel') }, () =>
              t('Cancel', 'Annuler', 'Cancelar'),
            ),
            h(
              Button,
              {
                type: 'primary',
                disabled: failed.value || !draft.canApply.value,
                onClick: apply,
                'aria-keyshortcuts': 'Control+Enter Meta+Enter',
              },
              () => t('Apply', 'Appliquer', 'Aplicar'),
            ),
          ],
        },
      )
  },
})
