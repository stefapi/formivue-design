import { GlobalRegistry } from '@formivue-design/core'

const labels = {
  title: ['Validation rules', 'Règles de validation', 'Reglas de validación'],
  help: [
    'Each rule has its own trigger and error message.',
    'Chaque règle possède son propre déclencheur et son message d’erreur.',
    'Cada regla tiene su propio evento y mensaje de error.',
  ],
  quick: ['Quick format', 'Format rapide', 'Formato rápido'],
  none: ['No format', 'Aucun format', 'Sin formato'],
  manage: ['Manage rules', 'Gérer les règles', 'Gestionar reglas'],
  create: ['Add a rule', 'Ajouter une règle', 'Añadir una regla'],
  hint: [
    'Limits, format, error message',
    'Limites, format, message d’erreur',
    'Límites, formato y mensaje de error',
  ],
  rule: ['Rule', 'Règle', 'Regla'],
  rules: ['Rules', 'Règles', 'Reglas'],
  empty: [
    'No rules. Add one or apply to clear validation rules.',
    'Aucune règle. Ajoutez-en une ou appliquez pour retirer les règles de validation.',
    'No hay reglas. Añada una o aplique para quitar las reglas.',
  ],
  emptyRule: [
    'Choose at least one check.',
    'Choisissez au moins un contrôle.',
    'Elija al menos una comprobación.',
  ],
  invalidRange: [
    'Check the minimum and maximum.',
    'Vérifiez les bornes minimale et maximale.',
    'Revise los límites mínimo y máximo.',
  ],
  invalidLength: [
    'Use a non-negative whole number.',
    'La longueur doit être un entier positif ou nul.',
    'La longitud debe ser un entero no negativo.',
  ],
  invalidPattern: [
    'Invalid regular expression.',
    'Expression régulière invalide.',
    'Expresión regular no válida.',
  ],
  stale: [
    'The rules have changed. Reopen this editor.',
    'Les règles ont changé. Rouvrez cet éditeur.',
    'Las reglas cambiaron. Vuelva a abrir el editor.',
  ],
  checks: ['Checks', 'Contrôles', 'Comprobaciones'],
  when: ['When to validate', 'Quand vérifier', 'Cuándo validar'],
  onInput: ['During input', 'Pendant la saisie', 'Durante la entrada'],
  onFocus: ['On focus', 'À l’entrée dans le champ', 'Al entrar en el campo'],
  onBlur: [
    'On leaving the field',
    'À la sortie du champ',
    'Al salir del campo',
  ],
  required: ['Require a value', 'Exiger une valeur', 'Exigir un valor'],
  whitespace: [
    'Reject spaces only',
    'Refuser une saisie composée uniquement d’espaces',
    'Rechazar solo espacios',
  ],
  limits: ['Limits', 'Limites', 'Límites'],
  limitsHelp: [
    'Applies to the number itself, text length or item count.',
    'Les bornes portent sur le nombre, la longueur du texte ou le nombre d’éléments.',
    'Los límites se aplican al número, la longitud del texto o la cantidad de elementos.',
  ],
  min: ['Minimum ≥', 'Minimum ≥', 'Mínimo ≥'],
  max: ['Maximum ≤', 'Maximum ≤', 'Máximo ≤'],
  len: ['Exact length', 'Longueur exacte', 'Longitud exacta'],
  exclusiveMinimum: [
    'Strict minimum >',
    'Minimum strict >',
    'Mínimo estricto >',
  ],
  exclusiveMaximum: [
    'Strict maximum <',
    'Maximum strict <',
    'Máximo estricto <',
  ],
  feedback: ['Error message', 'Message d’erreur', 'Mensaje de error'],
  automatic: ['Default message', 'Message automatique', 'Mensaje automático'],
  advanced: [
    'Advanced checks',
    'Contrôles avancés',
    'Comprobaciones avanzadas',
  ],
  pattern: ['Regular expression', 'Expression régulière', 'Expresión regular'],
  custom: [
    'Custom validator',
    'Validateur personnalisé',
    'Validador personalizado',
  ],
  codeHint: [
    'JavaScript function without the surrounding braces {{ }}.',
    'Fonction JavaScript sans les délimiteurs {{ }}.',
    'Función JavaScript sin los delimitadores {{ }}.',
  ],
  preserved: [
    'Additional settings kept',
    'Réglages supplémentaires conservés',
    'Ajustes adicionales conservados',
  ],
  apply: ['Apply', 'Appliquer', 'Aplicar'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  moveUp: ['Move up', 'Monter', 'Subir'],
  moveDown: ['Move down', 'Descendre', 'Bajar'],
  remove: ['Remove', 'Supprimer', 'Eliminar'],
}
export function messages() {
  const language = GlobalRegistry.getDesignerLanguage()
  const index = language.startsWith('fr')
    ? 1
    : language.startsWith('es')
      ? 2
      : 0
  return (key: keyof typeof labels) => labels[key][index]
}
