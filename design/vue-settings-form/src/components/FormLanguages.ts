import { commitLanguages, SettingsFormContext } from '../shared/context'
import { inject, defineComponent, h, ref, useId, type PropType } from 'vue'
import { GlobalRegistry } from '@formivue-design/core'
import { Button, Dialog } from '@formivue-design/vue-ui'
import { readDocumentI18n, type DocumentI18nConfig } from '@formivue/vue'

const control =
  'w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm'
const suggestions =
  'fr en es de it pt nl ar zh ja fr-CA en-GB en-US pt-BR'.split(' ')

export const FormLanguages = defineComponent({
  name: 'FormLanguages',
  inheritAttrs: false,
  props: {
    value: Object as PropType<DocumentI18nConfig>,
  },
  emits: ['change'],
  setup(props, { emit, attrs }) {
    const commit = inject(commitLanguages, null)
    const settings = inject(SettingsFormContext, null)
    const blockedAtOpen = ref(false)
    let original: string
    const id = useId()
    const open = ref(false)
    const locales = ref<string[]>([])
    const primary = ref('')
    const fallback = ref('')
    const input = ref('')
    const error = ref('')
    const language = GlobalRegistry.getDesignerLanguage()
    const t = (en: string, fr: string, es: string) =>
      language.startsWith('fr') ? fr : language.startsWith('es') ? es : en
    const title = t(
      'Form languages',
      'Langues du formulaire',
      'Idiomas del formulario',
    )
    const addLabel = t(
      'Add a language',
      'Ajouter une langue',
      'Añadir un idioma',
    )
    const defaultLabel = t(
      'Default language',
      'Langue par défaut',
      'Idioma predeterminado',
    )
    const fallbackLabel = t(
      'Fallback language',
      'Langue de repli',
      'Idioma de respaldo',
    )
    const names =
      typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(language, { type: 'language' })
        : undefined
    const label = (tag: string) =>
      names?.of(new Intl.Locale(tag).baseName) ?? tag
    function start() {
      blockedAtOpen.value = !!settings?.languageEditing?.blocker
      original = JSON.stringify(props.value)
      let current: DocumentI18nConfig | undefined
      error.value = ''
      try {
        if (props.value) current = readDocumentI18n(props.value)
      } catch {
        error.value = t(
          'Invalid settings. Configure languages again.',
          'Configuration invalide. Redéfinissez les langues.',
          'Configuración no válida. Vuelva a configurar los idiomas.',
        )
      }
      locales.value = [...(current?.locales ?? [])]
      primary.value = current?.defaultLocale ?? ''
      fallback.value = current?.fallbackLocale ?? ''
      input.value = ''
      open.value = true
    }
    function add() {
      if (!input.value.trim()) return
      let tag: string
      try {
        tag = Intl.getCanonicalLocales(input.value.trim())[0]
      } catch {
        error.value = t(
          'Invalid language tag. Try en-GB.',
          'Code de langue invalide. Essayez fr-CA.',
          'Código de idioma no válido. Pruebe es-MX.',
        )
        return
      }
      if (locales.value.includes(tag)) {
        error.value = t(
          'Language already active.',
          'Langue déjà active.',
          'Idioma ya activo.',
        )
        return
      }
      locales.value.push(tag)
      primary.value ||= tag
      input.value = error.value = ''
    }
    function change(index: number, offset: number) {
      const [tag] = locales.value.splice(index, 1)
      if (offset) locales.value.splice(index + offset, 0, tag)
      else {
        if (primary.value === tag) primary.value = locales.value[0]
        if (fallback.value === tag) fallback.value = ''
      }
      error.value = ''
    }
    function apply() {
      if (original !== JSON.stringify(props.value)) {
        error.value = t(
          'The languages changed while this window was open. Reopen it to see the latest list.',
          'Les langues ont changé depuis l’ouverture de cette fenêtre. Rouvrez-la pour voir la liste à jour.',
          'Los idiomas cambiaron mientras esta ventana estaba abierta. Vuelva a abrirla para ver la lista actual.',
        )
        return
      }
      try {
        const config = readDocumentI18n({
          locales: locales.value,
          defaultLocale: primary.value,
          ...(fallback.value && { fallbackLocale: fallback.value }),
        })
        if (commit) commit(config)
        else emit('change', config)
      } catch (cause) {
        const detail =
          settings?.languageEditing?.blocker?.message ??
          settings?.languageEditing?.formatError?.(cause)
        error.value =
          t(
            'Languages were not saved.',
            'Les langues n’ont pas été enregistrées.',
            'No se guardaron los idiomas.',
          ) +
          ' ' +
          (detail ?? (cause instanceof Error ? cause.message : ''))
        return
      }
      open.value = false
    }
    function selector(text: string, isFallback = false) {
      const selection = isFallback ? fallback : primary
      return h('label', { class: 'grid min-w-0 gap-1.5 font-medium' }, [
        text,
        h(
          'select',
          {
            class: control,
            value: selection.value,
            onChange: (event: Event) => {
              selection.value = (event.target as HTMLSelectElement).value
            },
          },
          [
            isFallback &&
              h(
                'option',
                { value: '' },
                t(
                  'Use default',
                  'Utiliser la langue par défaut',
                  'Usar el predeterminado',
                ),
              ),
            ...locales.value.map((tag) =>
              h('option', { value: tag, key: tag }, label(tag) + ' · ' + tag),
            ),
          ],
        ),
      ])
    }
    function row(tag: string, index: number) {
      const action = (
        offset: number,
        text: string,
        symbol: string,
        disabled: boolean,
      ) =>
        h(
          Button,
          {
            size: 'small',
            type: 'text',
            disabled,
            title: text,
            'aria-label': text + ' · ' + tag,
            onClick: () => change(index, offset),
          },
          () => symbol,
        )
      return h(
        'li',
        {
          key: tag,
          class:
            'flex items-center gap-1 rounded-lg border border-border px-2 py-1.5',
        },
        [
          h(
            'span',
            { class: 'w-6 text-center text-xs text-muted-foreground' },
            index + 1,
          ),
          h(
            'span',
            { class: 'min-w-0 flex-1 truncate font-medium' },
            label(tag),
          ),
          h(
            'code',
            {
              class: 'max-w-24 truncate rounded bg-muted px-2 py-1 text-xs',
              title: tag,
            },
            tag,
          ),
          action(-1, t('Move up', 'Monter', 'Subir'), '↑', index === 0),
          action(
            1,
            t('Move down', 'Descendre', 'Bajar'),
            '↓',
            index === locales.value.length - 1,
          ),
          action(
            0,
            t('Deactivate', 'Désactiver', 'Desactivar'),
            '×',
            locales.value.length === 1,
          ),
        ],
      )
    }
    const trigger = () =>
      h(
        Button,
        {
          id: attrs.id,
          tabindex: open.value ? -1 : undefined,
          block: true,
          'aria-haspopup': 'dialog',
          'aria-label': title,
        },
        () =>
          props.value?.locales?.length
            ? props.value.defaultLocale +
              (props.value.locales.length > 1
                ? '  +' + (props.value.locales.length - 1)
                : '')
            : t('Configure', 'Configurer', 'Configurar'),
      )
    return () => {
      const blocker = blockedAtOpen.value && settings?.languageEditing?.blocker
      return h(
        Dialog,
        {
          'data-translation-dialog': 'languages',
          open: open.value,
          title,
          description: blocker
            ? undefined
            : t(
                'Preview follows this order. Deactivating a language keeps its translations.',
                'La prévisualisation suit cet ordre. Désactiver une langue conserve ses traductions.',
                'La vista previa sigue este orden. Desactivar un idioma conserva sus traducciones.',
              ),
          style: { maxWidth: '94vw', maxHeight: '90dvh', overflowY: 'auto' },
          'onUpdate:open': (value: boolean) => {
            if (value) start()
            else open.value = false
          },
        },
        {
          trigger,
          default: () =>
            blocker
              ? h(
                  'p',
                  {
                    role: 'status',
                    class: 'rounded-lg bg-amber-50 p-3 text-amber-950',
                  },
                  blocker.message,
                )
              : h('div', { class: 'grid gap-3 pt-2' }, [
                  h('div', { class: 'flex items-center gap-2' }, [
                    h('input', {
                      class: control,
                      list: id,
                      placeholder: addLabel + ' (fr, en-GB…)',
                      'aria-label': addLabel,
                      value: input.value,
                      'aria-invalid': !!error.value,
                      'aria-describedby': error.value
                        ? id + '-error'
                        : undefined,
                      onInput: (event: Event) => {
                        input.value = (event.target as HTMLInputElement).value
                        error.value = ''
                      },
                      onKeydown: (event: KeyboardEvent) => {
                        if (event.key === 'Enter' && !event.isComposing) {
                          event.preventDefault()
                          add()
                        }
                      },
                    }),
                    h(
                      'datalist',
                      { id },
                      suggestions
                        .filter((tag) => !locales.value.includes(tag))
                        .map((tag) => h('option', { value: tag }, label(tag))),
                    ),
                    h(
                      Button,
                      { disabled: !input.value.trim(), onClick: add },
                      () => t('Add', 'Ajouter', 'Añadir'),
                    ),
                  ]),
                  error.value &&
                    h(
                      'p',
                      {
                        id: id + '-error',
                        role: 'alert',
                        class: 'text-destructive',
                      },
                      error.value,
                    ),
                  locales.value.length
                    ? h(
                        'ol',
                        { class: 'grid max-h-60 gap-1.5 overflow-auto' },
                        locales.value.map(row),
                      )
                    : null,
                  locales.value.length
                    ? h(
                        'div',
                        {
                          class:
                            'grid gap-3 rounded-lg bg-muted/50 p-3 sm:grid-cols-2',
                        },
                        [selector(defaultLabel), selector(fallbackLabel, true)],
                      )
                    : null,
                ]),
          footer: () => [
            h(
              Button,
              {
                onClick: () => {
                  open.value = false
                },
              },
              () => t('Cancel', 'Annuler', 'Cancelar'),
            ),
            blocker
              ? h(
                  Button,
                  {
                    type: 'primary',
                    onClick: () => {
                      open.value = false
                      blocker.resolve()
                    },
                  },
                  () =>
                    t(
                      'Open data model',
                      'Ouvrir le modèle de données',
                      'Abrir el modelo de datos',
                    ),
                )
              : h(
                  Button,
                  {
                    type: 'primary',
                    disabled: !locales.value.length || !!input.value.trim(),
                    onClick: apply,
                  },
                  () => t('Apply', 'Appliquer', 'Aplicar'),
                ),
          ],
        },
      )
    }
  },
})
