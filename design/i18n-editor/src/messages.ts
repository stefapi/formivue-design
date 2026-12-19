export function messages(language: string) {
  const code = language.toLowerCase().split('-')[0]
  return (en: string, fr: string, es: string) =>
    code === 'fr' ? fr : code === 'es' ? es : en
}
