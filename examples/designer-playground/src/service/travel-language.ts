import {
  exampleLanguage,
  message,
  type Message,
} from '../../../shared/language'

export const travelLanguages = ['en', 'fr', 'es'] as const
export const travelLanguageSettings = () => ({
  locales: [...travelLanguages],
  defaultLocale: exampleLanguage.value,
  fallbackLocale: 'en',
})

export function travelText(
  title: Message,
  kind: 'model' | 'component' | 'label' | 'option' | 'aria-label' = 'model',
  placeholder?: Message,
) {
  function entry(text: string, index: number) {
    if (kind === 'option') return { label: text }
    if (kind !== 'model')
      return { props: { [kind === 'component' ? 'title' : kind]: text } }
    return {
      title: text,
      ...(placeholder && { props: { placeholder: placeholder[index] } }),
    }
  }
  return {
    'x-i18n': Object.fromEntries(
      travelLanguages.map((lang, i) => [lang, entry(title[i], i)]),
    ),
  }
}

export function travelOption(value: string, title: Message) {
  return { value, label: message(title), ...travelText(title, 'option') }
}
export function travelTitle(title: Message) {
  return {
    ...travelText(title, 'component'),
    'x-component-props': { title: message(title) },
  }
}
