import { h } from 'vue'
import {
  type ScenarioArrayOverride,
  type ScenarioIdentityKey,
  validDuplicateKeys,
} from '@formivue/rules-inspector'

const labels = {
  title: [
    'Nested keys for duplicates',
    'Clés imbriquées des doublons',
    'Claves anidadas de duplicados',
  ],
  hint: [
    'Enter /lines or /groups/*/lines. Use one field per input, such as sku or product/sku. Expected row keys take priority.',
    'Saisissez /lignes ou /groupes/*/lignes. Indiquez un champ par zone, par exemple sku ou produit/sku. Les clés des lignes attendues sont prioritaires.',
    'Escribe /lineas o /grupos/*/lineas. Usa un campo por entrada, como sku o producto/sku. Las claves de las filas esperadas tienen prioridad.',
  ],
  path: ['Array path', 'Chemin du tableau', 'Ruta de la lista'],
  field: ['Key field', 'Champ de la clé', 'Campo de la clave'],
  add: [
    'Add nested array',
    'Ajouter un tableau imbriqué',
    'Añadir lista anidada',
  ],
  remove: [
    'Remove nested array',
    'Retirer le tableau imbriqué',
    'Quitar lista anidada',
  ],
  addField: [
    'Add key field',
    'Ajouter un champ à la clé',
    'Añadir campo a la clave',
  ],
  removeField: ['Remove field', 'Retirer le champ', 'Quitar campo'],
  empty: [
    'Set identification key',
    'Définir la clé d’identification',
    'Definir clave de identificación',
  ],
  invalid: [
    'Check array paths and key fields. Each path and each field must be unique and nonempty.',
    'Vérifiez les chemins des tableaux et les champs de chaque clé. Évitez les doublons et les valeurs vides.',
    'Comprueba las rutas y los campos de cada clave. Evita duplicados y valores vacíos.',
  ],
}
const translate = (locale?: string) => (key: keyof typeof labels) =>
  labels[key][locale?.startsWith('fr') ? 1 : locale?.startsWith('es') ? 2 : 0]
export const duplicateKeyError = (locale?: string) =>
  translate(locale)('invalid')

export function manualKey(
  locale: string | undefined,
  key: ScenarioIdentityKey | undefined,
  update: (key?: ScenarioIdentityKey) => void,
) {
  const t = translate(locale)
  if (key === undefined)
    return h(
      'button',
      { type: 'button', onClick: () => update('') },
      t('empty'),
    )
  const fields = Array.isArray(key) ? key : [key]
  const set = (next: typeof fields) => update(next.length > 1 ? next : next[0])
  return h('div', { class: 'fv-manual-key' }, [
    ...fields.map((field, i) =>
      h('div', [
        h('label', [
          t('field') + ' ' + (i + 1),
          h('input', {
            placeholder: 'product/sku',
            value: (typeof field === 'string' ? [field] : field.path)
              .map((part) => part.replace(/~/g, '~0').replace(/\//g, '~1'))
              .join('/'),
            onInput: (e: Event) => {
              const path = (e.target as HTMLInputElement).value
                .split('/')
                .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'))
              const next = fields.slice()
              next[i] = path.length === 1 ? path[0] : { path }
              set(next)
            },
          }),
        ]),
        h(
          'button',
          {
            type: 'button',
            onClick: () => set(fields.filter((_, index) => index !== i)),
          },
          t('removeField'),
        ),
      ]),
    ),
    h(
      'button',
      { type: 'button', onClick: () => set([...fields, '']) },
      t('addField'),
    ),
  ])
}

type Keys = NonNullable<ScenarioArrayOverride['duplicateKeys']>
export function duplicateKeysEditor(
  locale: string | undefined,
  keys: Keys = [],
  update: (keys?: Keys) => void,
) {
  const t = translate(locale)
  function edit(i: number, value?: Keys[number]) {
    const next = keys.slice()
    if (value) next[i] = value
    else next.splice(i, 1)
    update(next.length ? next : undefined)
  }
  return h('details', { class: 'fv-duplicate-keys' }, [
    h('summary', t('title') + ' (' + keys.length + ')'),
    h('p', t('hint')),
    ...keys.map((entry, i) =>
      h('fieldset', [
        h('label', [
          t('path'),
          h('input', {
            placeholder: '/lines',
            value: entry.path,
            onInput: (e: Event) =>
              edit(i, { ...entry, path: (e.target as HTMLInputElement).value }),
          }),
        ]),
        manualKey(locale, entry.identityKey, (identityKey) =>
          edit(i, { ...entry, identityKey: identityKey ?? '' }),
        ),
        h('button', { type: 'button', onClick: () => edit(i) }, t('remove')),
      ]),
    ),
    h(
      'button',
      {
        type: 'button',
        onClick: () => update([...keys, { path: '', identityKey: '' }]),
      },
      t('add'),
    ),
    keys.length > 0 &&
      !validDuplicateKeys(keys) &&
      h('p', { role: 'alert' }, t('invalid')),
  ])
}
