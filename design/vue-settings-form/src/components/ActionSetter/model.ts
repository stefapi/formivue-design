import {
  isActionFieldPath,
  isActionIdentifier,
  parseActionDocument,
  type ActionDocument,
  type ActionStep,
} from '@formivue/actions'
import type { TreeNode } from '@formivue-design/core'

export const commands = {
  'form.validate': [
    'Validate the form',
    'Valider le formulaire',
    'Validar el formulario',
  ],
  'form.submit': [
    'Submit the form',
    'Envoyer le formulaire',
    'Enviar el formulario',
  ],
  'form.reset': [
    'Reset the form',
    'Réinitialiser le formulaire',
    'Restablecer el formulario',
  ],
  'form.clearErrors': [
    'Clear form errors',
    'Effacer les erreurs du formulaire',
    'Borrar errores del formulario',
  ],
  'field.validate': ['Validate field', 'Valider le champ', 'Validar el campo'],
  'field.reset': [
    'Reset field',
    'Réinitialiser le champ',
    'Restablecer el campo',
  ],
  'field.setValue': [
    'Set the value of',
    'Définir la valeur de',
    'Asignar un valor a',
  ],
  'field.focus': ['Focus field', 'Placer le curseur dans', 'Enfocar el campo'],
  show: ['Show field', 'Afficher le champ', 'Mostrar el campo'],
  hide: ['Hide field', 'Masquer le champ', 'Ocultar el campo'],
  enable: ['Enable field', 'Activer le champ', 'Activar el campo'],
  disable: ['Disable field', 'Désactiver le champ', 'Desactivar el campo'],
  require: ['Require field', 'Rendre obligatoire le champ', 'Exigir el campo'],
  optional: [
    'Make field optional',
    'Rendre facultatif le champ',
    'Hacer opcional el campo',
  ],
} as const
const states = {
  show: ['hidden', false],
  hide: ['hidden', true],
  enable: ['disabled', false],
  disable: ['disabled', true],
  require: ['required', true],
  optional: ['required', false],
} as const
export type Command = keyof typeof commands
export type Draft = {
  event: 'click' | 'blur'
  command: Command
  field: string
  value: string
}
export function validation(command: Command) {
  return command === 'form.validate' || command === 'field.validate'
}

export function identify(step: ActionStep): Command | undefined {
  if (step.type === 'field.setState') {
    const entries = Object.entries(step.state)
    if (entries.length !== 1) return
    const [[name, expr]] = entries
    if (expr.kind !== 'literal') return
    return (Object.keys(states) as (keyof typeof states)[]).find(
      (key) => states[key][0] === name && states[key][1] === expr.value,
    )
  }
  if (Object.prototype.hasOwnProperty.call(commands, step.type))
    return step.type as Command
}
export function unpack(input: unknown) {
  let doc: ActionDocument
  try {
    doc = parseActionDocument(input)
  } catch {
    return
  }
  return simpleDraft(doc)
}
export function simpleDraft(doc: ActionDocument) {
  const { click, blur } = doc.events
  const event = click ? 'click' : 'blur'
  const steps = click ?? blur
  if (Object.keys(doc.events).length !== 1 || steps?.length !== 1) return
  const [step] = steps
  const command = identify(step)
  if (!command || (event === 'blur' && !validation(command))) return
  let value = ''
  if (step.type === 'field.setValue') {
    if (step.value.kind !== 'literal' || step.value.value === null) return
    value = String(step.value.value)
  }
  const draft: Draft = {
    event,
    command,
    field: 'field' in step ? step.field : '',
    value,
  }
  return { doc, step, draft }
}

export interface RuleChoice {
  id: string
  name: string
}
export interface Target {
  reactions?: readonly string[]
  path: string
  label: string
  type: string
}
export function targets(root: TreeNode): Target[] {
  const unique = new Map<string, Target | null>()
  function visit(node: TreeNode, parent: string) {
    for (const child of node.children) {
      if (child.componentName !== 'Field') continue
      const { type, title, name } = child.props
      if (type === 'void') {
        visit(child, parent)
        continue
      }
      const path = parent + (name || child.id)
      if (!isActionFieldPath(path)) continue
      const entries = child.props['x-declarative-reactions']?.entries
      const reactions: string[] = Array.isArray(entries)
        ? entries
            .filter(
              (e) =>
                (e?.mode === 'manual' || e?.mode === 'mixed') &&
                isActionIdentifier(e.id),
            )
            .map((e) => e.id)
        : []
      unique.set(
        path,
        unique.has(path)
          ? null
          : {
              path,
              type,
              ...(reactions.length ? { reactions } : {}),
              label: title ? String(title) : path,
            },
      )
      if (type !== 'array') visit(child, path + '.')
    }
  }
  if (root) visit(root, '')
  return [...unique.values()].filter((item): item is Target => !!item)
}
export function requiresTarget(command: Command) {
  return !command.startsWith('form.')
}
export function build(
  source: ReturnType<typeof unpack>,
  draft: Draft,
  target?: Target,
) {
  if (!source) return
  const step = commandStep(source.step.id, draft, target)
  if (!step) return
  return { ...source.doc, events: { [draft.event]: [step] } }
}
export function literalValue(target: Target, value: string) {
  const numeric = target.type === 'number' || target.type === 'integer'
  if (
    numeric &&
    (!value.trim() ||
      !Number.isFinite(Number(value)) ||
      (target.type === 'integer' && !Number.isInteger(Number(value))))
  )
    return
  if (target.type === 'boolean' && !['true', 'false'].includes(value)) return
  if (!['boolean', 'string', 'number', 'integer'].includes(target.type)) return
  const literal = numeric
    ? Number(value)
    : target.type === 'boolean'
      ? value === 'true'
      : value
  return literal
}
export function commandStep(
  id: string,
  draft: Draft,
  target?: Target,
): ActionStep | undefined {
  const { command, event, field, value } = draft
  if (
    (requiresTarget(command) && (!target || target.path !== field)) ||
    (event === 'blur' && !validation(command))
  )
    return
  let step
  if (command === 'field.setValue') {
    const literal = literalValue(target, value)
    if (literal === undefined) return
    step = {
      id,
      type: command,
      field,
      value: { kind: 'literal', value: literal },
    }
  } else if (Object.prototype.hasOwnProperty.call(states, command)) {
    const [key, flag] = states[command as keyof typeof states]
    step = {
      id,
      type: 'field.setState',
      field,
      state: { [key]: { kind: 'literal', value: flag } },
    }
  } else
    step = { id, type: command, ...(requiresTarget(command) ? { field } : {}) }
  try {
    return parseActionDocument({ version: 1, events: { [event]: [step] } })
      .events[event][0]
  } catch {
    return
  }
}

// Presentation metadata only. URLs, credentials and transport stay with the host.
export interface ConnectorChoice {
  id: string
  name: string
  method: 'GET' | 'POST'
  field: string
  kind: 'value' | 'options'
  parameters: readonly string[]
}

export interface ApprovalChoice extends RuleChoice {
  role: string
}

// Page addresses belong to the closest containing Questionnaire or Stepper.
export function flowPages(node?: TreeNode): RuleChoice[] {
  for (let parent = node?.parent; parent; parent = parent.parent) {
    const type = parent.props['x-component']
    if (type !== 'Stepper' && type !== 'Questionnaire') continue
    return parent.children.flatMap((child) => {
      const props = child.props
      const id = props.name || child.id
      if (
        props['x-component'] !== type + 'Step' ||
        ['none', 'hidden'].includes(props['x-display']) ||
        !isActionFieldPath(id)
      )
        return []
      return [
        {
          id,
          name: String(props['x-component-props']?.title || props.title || id),
        },
      ]
    })
  }
  return []
}
