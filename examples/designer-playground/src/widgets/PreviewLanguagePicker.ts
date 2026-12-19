import { h } from 'vue'
import { message, exampleLanguage } from '../../../shared/language'
import { businessIcon } from './businessButton'

function languageName(tag: string) {
  try {
    const name = new Intl.DisplayNames(tag, {
      type: 'language',
      fallback: 'none',
    }).of(new Intl.Locale(tag).baseName)
    if (name) return name[0].toLocaleUpperCase(tag) + name.slice(1)
  } catch {
    // Intl.DisplayNames may not be available in the host.
  }
  return tag
}

export function PreviewLanguagePicker({
  locale,
  locales,
  onSelect,
}: {
  locale: string
  locales: readonly string[]
  onSelect: (lang: string) => void
}) {
  const title = message([
    'Form language',
    'Langue du formulaire',
    'Idioma del formulario',
  ])
  const names = locales.map(languageName)
  const compact = locales.length > 4
  const choices = locales.map((lang, i) => {
    const label =
      names.indexOf(names[i]) === names.lastIndexOf(names[i]) ? names[i] : lang
    return compact
      ? h('option', { key: lang, lang, value: lang }, label)
      : h(
          'button',
          {
            key: lang,
            type: 'button',
            lang,
            'aria-pressed': lang === locale,
            onClick: () => {
              if (lang !== locale) onSelect(lang)
            },
          },
          label,
        )
  })
  return h(
    'div',
    {
      class: 'preview-language',
      lang: exampleLanguage.value,
      role: 'group',
      'aria-label': title,
    },
    [
      h('strong', [businessIcon('language'), title]),
      compact
        ? h(
            'select',
            {
              'aria-label': title,
              value: locale,
              onChange: (event: Event) =>
                onSelect((event.target as HTMLSelectElement).value),
            },
            choices,
          )
        : h('div', choices),
    ],
  )
}
