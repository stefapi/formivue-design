import { h } from 'vue'
import { message, exampleLanguage } from '../../../shared/language'
import { travelLanguages } from '../service/travel-language'
import { businessIcon } from './businessButton'

export function TravelLanguagePicker({
  locale,
  onSelect,
}: {
  locale: string
  onSelect: (lang: string) => void
}) {
  const title = message([
    'Form language',
    'Langue du formulaire',
    'Idioma del formulario',
  ])
  return h(
    'div',
    {
      class: 'travel-language',
      lang: exampleLanguage.value,
      role: 'group',
      'aria-label': title,
    },
    [
      h('strong', [businessIcon('language'), title]),
      h(
        'div',
        travelLanguages.map((lang, i) =>
          h(
            'button',
            {
              type: 'button',
              lang,
              'aria-pressed': lang === locale,
              onClick: () => {
                if (lang !== locale) onSelect(lang)
              },
            },
            ['English', 'Français', 'Español'][i],
          ),
        ),
      ),
    ],
  )
}
