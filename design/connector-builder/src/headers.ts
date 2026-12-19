import { h } from 'vue'
import {
  requiresSecret,
  type ConnectorSecrets,
  type ConnectorHeader,
  type RestConnector,
  type SecretHeader,
} from '@formivue/connectors'

export function translate(locale?: string) {
  return (en: string, fr: string, es: string) =>
    locale?.startsWith('fr') ? fr : locale?.startsWith('es') ? es : en
}
export function secretInput(
  item: RestConnector,
  header: SecretHeader,
  secrets: ConnectorSecrets,
  locale?: string,
  onChange?: () => void,
) {
  const t = translate(locale)
  return h('label', [
    t('Session secret', 'Secret de session', 'Secreto de sesión') +
      ' · ' +
      header.name,
    h('input', {
      type: 'password',
      autocomplete: 'off',
      spellcheck: false,
      value: secrets.resolve(item, header) ?? '',
      placeholder:
        header.scheme === 'Basic'
          ? 'Base64'
          : t('Not saved', 'Non enregistré', 'No guardado'),
      onInput: (e: Event) => {
        secrets.set(item, header, (e.target as HTMLInputElement).value)
        onChange?.()
      },
    }),
  ])
}

export function headerEditor(
  item: RestConnector,
  secrets: ConnectorSecrets,
  locale: string | undefined,
  update: (headers: ConnectorHeader[]) => void,
  onSecretChange: () => void,
) {
  const t = translate(locale)
  const headers = item.headers ?? []
  const templates: [string, ConnectorHeader][] = [
    ['Bearer', { name: 'Authorization', secret: true, scheme: 'Bearer' }],
    ['Basic', { name: 'Authorization', secret: true, scheme: 'Basic' }],
    ['X-API-Key', { name: 'X-API-Key', secret: true }],
    [
      t('Custom secret', 'Secret personnalisé', 'Secreto personalizado'),
      { name: '', secret: true },
    ],
    [
      t('Public header', 'En-tête public', 'Cabecera pública'),
      { name: '', value: '' },
    ],
  ]
  const input = (
    title: string,
    value: string,
    set: (next: string) => void,
    placeholder: string,
  ) =>
    h('label', [
      title,
      h('input', {
        value,
        placeholder,
        spellcheck: false,
        onInput: (e: Event) => set((e.target as HTMLInputElement).value),
      }),
    ])
  return h('section', { class: 'fv-rest-headers' }, [
    h('h3', [
      t('HTTP headers', 'En-têtes HTTP', 'Cabeceras HTTP'),
      h('span', headers.length),
    ]),
    h(
      'div',
      { class: 'fv-rest-presets' },
      templates.map(([name, preset]) =>
        h(
          'button',
          {
            type: 'button',
            disabled:
              !!preset.name &&
              headers.some(
                (row) => row.name.toLowerCase() === preset.name.toLowerCase(),
              ),
            onClick: () => update([...headers, preset]),
          },
          '+ ' + name,
        ),
      ),
    ),
    ...headers.map((entry, i) => {
      function replace(next: ConnectorHeader) {
        if ('secret' in entry) secrets.set(item, entry, '')
        update(headers.map((v, j) => (j === i ? next : v)))
      }
      return h('div', { class: 'fv-rest-row fv-header-row' }, [
        input(
          t('Header', 'En-tête', 'Cabecera'),
          entry.name,
          (name) =>
            replace(
              'value' in entry && requiresSecret(name)
                ? { name, secret: true }
                : { ...entry, name },
            ),
          'X-Client',
        ),
        'secret' in entry
          ? input(
              t('Prefix', 'Préfixe', 'Prefijo'),
              entry.scheme ?? '',
              (scheme) =>
                replace({
                  name: entry.name,
                  secret: true,
                  ...(scheme ? { scheme } : {}),
                }),
              t('None', 'Aucun', 'Ninguno'),
            )
          : null,
        'secret' in entry
          ? secretInput(item, entry, secrets, locale, onSecretChange)
          : input(
              t(
                'Public value · saved',
                'Valeur publique · enregistrée',
                'Valor público · guardado',
              ),
              entry.value,
              (value) => replace({ ...entry, value }),
              'fr-FR',
            ),
        h(
          'button',
          {
            type: 'button',
            onClick: () => {
              if ('secret' in entry) secrets.set(item, entry, '')
              update(headers.filter((_, j) => i !== j))
            },
          },
          t('Remove', 'Supprimer', 'Eliminar'),
        ),
      ])
    }),
    headers.length > 0 &&
      h(
        'small',
        t(
          'Only public values are saved. Enter secrets after setting the URL, method and header name.',
          'Seules les valeurs publiques sont enregistrées. Saisissez les secrets après avoir défini l’URL, la méthode et le nom de l’en-tête.',
          'Solo se guardan valores públicos. Introduce los secretos después de configurar la URL, el método y la cabecera.',
        ),
      ),
  ])
}
