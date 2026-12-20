import type { HostActionChoice } from '@formivue/actions'
import {
  commands,
  requiresTarget,
  validation,
  type Command,
  type RuleChoice,
  type Target,
} from './model'
import { stepTitles } from './titles'

const categories = {
  form: ['Form', 'Formulaire', 'Formulario'],
  field: ['Fields', 'Champs', 'Campos'],
  logic: ['Logic', 'Logique', 'Lógica'],
  data: ['Connectors', 'Connecteurs', 'Conectores'],
  business: [
    'Business rules and reactions',
    'Règles et réactions',
    'Reglas y reacciones',
  ],
  workflow: [
    'Approval workflow',
    'Circuit de validation',
    'Circuito de aprobación',
  ],
  navigation: ['Navigation', 'Navigation', 'Navegación'],
  interaction: ['Interaction', 'Interaction', 'Interacción'],
  host: ['Host application', 'Application hôte', 'Aplicación anfitriona'],
  shared: ['Global actions', 'Actions globales', 'Acciones globales'],
}
export type Category = keyof typeof categories
const reasons = {
  cycle: [
    'No action can be called without a cycle.',
    'Aucune action disponible sans créer de cycle.',
    'No hay acciones disponibles sin crear un ciclo.',
  ],
  limit: [
    'Not enough room for child steps.',
    'La limite ne permet plus d’ajouter des sous-étapes.',
    'No hay espacio para pasos secundarios.',
  ],
  extension: [
    'Enable ActionBuilder to edit sequences.',
    'Activez ActionBuilder pour éditer les séquences.',
    'Activa ActionBuilder para editar secuencias.',
  ],
  blur: [
    'Only validation is available on blur.',
    'Seule la validation est disponible à la perte du focus.',
    'Al perder el foco solo se puede validar.',
  ],
  field: [
    'Add a target field.',
    'Ajoutez un champ cible.',
    'Añade un campo de destino.',
  ],
  scalar: [
    'Add a text, numeric or boolean field.',
    'Ajoutez un champ texte, numérique ou booléen.',
    'Añade un campo de texto, numérico o booleano.',
  ],
  connector: [
    'Configure a connector.',
    'Configurez un connecteur.',
    'Configura un conector.',
  ],
  unsupported: [
    'No editor for this operation yet.',
    'Cette opération ne dispose pas encore d’éditeur.',
    'Esta operación aún no tiene editor.',
  ],
  rule: [
    'Enable a business rule.',
    'Activez une règle métier.',
    'Activa una regla de negocio.',
  ],
  reaction: [
    'Add a manual or mixed reaction.',
    'Ajoutez une réaction manuelle ou mixte.',
    'Añade una reacción manual o mixta.',
  ],
  workflow: [
    'Configure an approval workflow.',
    'Configurez un circuit de validation.',
    'Configura un circuito de aprobación.',
  ],
  step: [
    'Add an approval step.',
    'Ajoutez une étape de validation.',
    'Añade una etapa de aprobación.',
  ],
  page: [
    'Place the button in a form with steps.',
    'Placez le bouton dans un formulaire à étapes.',
    'Coloca el botón en un formulario con pasos.',
  ],
  event: [
    'Declare an event in the host app.',
    'Déclarez un événement dans l’application hôte.',
    'Declara un evento en la aplicación.',
  ],
  handler: [
    'Register a host function.',
    'Déclarez une fonction dans l’application hôte.',
    'Registra una función en la aplicación.',
  ],
  global: [
    'Create a global action first.',
    'Créez une action globale.',
    'Crea una acción global.',
  ],
}
export interface CatalogContext {
  fields: readonly Target[]
  rules?: readonly RuleChoice[]
  connectors?: readonly RuleChoice[]
  globals?: readonly { id: string }[]
  host?: readonly HostActionChoice[]
  workflow?: readonly RuleChoice[] | null
  pages?: readonly RuleChoice[]
  simpleOnly?: boolean
  leafOnly?: boolean
  excludesCallers?: boolean
  blur?: boolean
}
export const scalar = (field: Target) =>
  ['string', 'number', 'integer', 'boolean'].includes(field.type)
type Reason = keyof typeof reasons
const needs = {
  field: (c: CatalogContext) => !c.fields.length,
  scalar: (c: CatalogContext) => !c.fields.some(scalar),
  connector: (c: CatalogContext) => !c.connectors?.length,
  unsupported: () => true,
  rule: (c: CatalogContext) => !c.rules?.length,
  reaction: (c: CatalogContext) => !c.fields.some((f) => f.reactions?.length),
  workflow: (c: CatalogContext) => !c.workflow,
  step: (c: CatalogContext) => !c.workflow?.length,
  page: (c: CatalogContext) => !c.pages?.length,
  event: (c: CatalogContext) => !c.host?.some((h) => h.type === 'host.emit'),
  handler: (c: CatalogContext) => !c.host?.some((h) => h.type === 'host.call'),
  global: (c: CatalogContext) => !c.globals?.length,
}
type Requirement = keyof typeof needs
const quickCommands = Object.keys(commands) as Command[]
const extra = {
  patch: ['form', 'form.patch', 'bulk lot patch', 'scalar'],
  sequence: ['logic', 'sequence', 'suite chain enchaîner'],
  condition: ['logic', 'condition', 'if else si sinon branche quand'],
  parallel: ['logic', 'parallel', 'simultané concurrent'],
  try: ['logic', 'try', 'catch finally erreur error repli'],
  stop: ['logic', 'stop', 'interrompre fin'],
  connector: [
    'data',
    'connector.run',
    'api http post get requête',
    'connector',
  ],
  'connector.cancel': [
    'data',
    'connector.cancel',
    'abort annuler',
    'unsupported',
  ],
  'connector.refresh': [
    'data',
    'connector.refresh',
    'reload recharger',
    'unsupported',
  ],
  reaction: ['business', 'reaction.run', 'manual manuel', 'reaction'],
  evaluateRule: ['business', 'rules.evaluate', 'tester', 'rule'],
  applyRule: ['business', 'rules.apply', 'exécuter', 'rule'],
  workflow: ['workflow', 'workflow.submit', 'envoyer', 'workflow'],
  'workflow.resubmit': [
    'workflow',
    'workflow.resubmit',
    'renvoyer',
    'workflow',
  ],
  'workflow.approve': [
    'workflow',
    'workflow.approve',
    'accepter valider approbation',
    'step',
  ],
  'workflow.return': ['workflow', 'workflow.return', 'retour corriger', 'step'],
  'workflow.reject': ['workflow', 'workflow.reject', 'refus rejeter', 'step'],
  'workflow.refresh': ['workflow', 'workflow.refresh', 'statut', 'workflow'],
  navigation: ['navigation', 'flow.next', 'avancer', 'page'],
  'flow.previous': ['navigation', 'flow.previous', 'reculer retour', 'page'],
  'flow.goTo': ['navigation', 'flow.goTo', 'sauter jump', 'page'],
  'ui.confirm': ['interaction', 'ui.confirm', 'dialogue confirmer'],
  'ui.notify': ['interaction', 'ui.notify', 'toast message alerte'],
  'host.emit': ['host', 'host.emit', 'event événement personnalisé', 'event'],
  'host.call': ['host', 'host.call', 'handler fonction', 'handler'],
  'action.call': ['shared', 'action.call', 'réutiliser shared', 'global'],
} as const satisfies Record<
  string,
  readonly [Category, keyof typeof stepTitles, string, Requirement?]
>
export type Kind =
  Exclude<Command, 'form.validate'> | 'command' | keyof typeof extra
export function quickCommand(kind: Kind): Command | undefined {
  if (kind === 'command') return 'form.validate'
  if (Object.prototype.hasOwnProperty.call(commands, kind))
    return kind as Command
}
type Entry = {
  kind: Kind
  category: Category
  label: readonly string[]
  alias: string
  requires?: Requirement
}
const entries: Entry[] = [
  ...quickCommands.map((key): Entry => ({
    kind: key === 'form.validate' ? 'command' : key,
    category: requiresTarget(key) ? 'field' : 'form',
    label: commands[key],
    alias:
      key === 'form.submit'
        ? 'submit soumettre envoyer'
        : key === 'form.reset'
          ? 'reset effacer vider'
          : !key.includes('.')
            ? 'field.setState ' + key
            : key,
    requires:
      key === 'field.setValue'
        ? 'scalar'
        : requiresTarget(key)
          ? 'field'
          : undefined,
  })),
  ...(Object.keys(extra) as (keyof typeof extra)[]).map((kind) => {
    const [category, type, alias, requires] = extra[kind]
    return {
      kind,
      category,
      label: stepTitles[type],
      alias: type + ' ' + alias,
      requires,
    }
  }),
]
function blocked(entry: Entry, context: CatalogContext): Reason | undefined {
  const command = quickCommand(entry.kind)
  if (
    context.leafOnly &&
    ['try', 'condition', 'parallel', 'sequence'].includes(entry.kind)
  )
    return 'limit'
  if (context.blur && (!command || !validation(command))) return 'blur'
  if (context.simpleOnly && !command) return 'extension'
  const req = entry.requires
  if (req === 'global' && context.excludesCallers && !context.globals?.length)
    return 'cycle'
  if (req === 'step' && needs.workflow(context)) return 'workflow'
  if (req && needs[req](context)) return req
}
export function available(kind: Kind, context: CatalogContext) {
  const entry = entries.find((e) => e.kind === kind)
  return !!entry && !blocked(entry, context)
}
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
export function groups(context: CatalogContext, i: number, query = '') {
  const words = normalize(query).split(' ')
  return (Object.keys(categories) as Category[]).map((key) => {
    const category = categories[key]
    const items = entries
      .filter((entry) => entry.category === key)
      .flatMap((entry) => {
        const text = normalize(
          [...category, ...entry.label, entry.kind, entry.alias].join(' '),
        )
        if (!words.every((word) => text.includes(word))) return []
        const reason = blocked(entry, context)
        return [
          {
            kind: entry.kind,
            label: entry.label[i],
            reason: reason && reasons[reason][i],
          },
        ]
      })
    return { key, label: category[i], items }
  })
}

export function quickOptions(
  context: CatalogContext,
  language: number,
): [string, string, string?][] {
  return entries.flatMap((entry): [string, string, string?][] => {
    const command = quickCommand(entry.kind)
    if (!command || (context.blur && !validation(command))) return []
    const reason = blocked(entry, context)
    return [
      [command, entry.label[language], reason && reasons[reason][language]],
    ]
  })
}
