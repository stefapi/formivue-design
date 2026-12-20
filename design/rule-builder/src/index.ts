import {
  VariablePicker,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import { defineComponent, h, type PropType, type VNodeChild } from 'vue'
import {
  createRuleRegistry,
  canRound,
  roundingModes,
  maxDecimals,
  type Rounding,
  type RoundingMode,
  aggregateKinds,
  canAggregate,
  isAggregateValue,
  isFormula,
  operations,
  maxFormulaDepth,
  type Formula,
  type Operand,
  type Operation,
  type Aggregate,
  type FooterDefinition,
  type FooterValue,
  type FooterValueMode,
  ruleScope,
  canReadRulePath,
  type Condition,
  type RuleAction,
  type RuleDocument,
  type RuleExtension,
  type Literal,
} from '@formivue/rules'

export interface RuleField {
  path: string
  footer?: Omit<FooterDefinition, 'field'>
  footers?: readonly Omit<FooterDefinition, 'field'>[]
  label?: string
  type?: 'string' | 'number' | 'boolean'
}
const labels = {
  comparison: ['Compare with', 'Comparer à', 'Comparar con'],
  footerValue: [
    'Footer value',
    'Valeur du pied de tableau',
    'Valor del pie de tabla',
  ],
  raw: ['Raw value', 'Valeur brute', 'Valor bruto'],
  rounded: ['Rounded value', 'Valeur arrondie', 'Valor redondeado'],
  adjusted: ['Adjusted value', 'Valeur ajustée', 'Valor ajustado'],
  adjustment: [
    'Rounding adjustment',
    'Montant de l’ajustement',
    'Importe del ajuste',
  ],
  noExtraRounding: [
    'No additional rounding',
    'Sans arrondi supplémentaire',
    'Sin redondeo adicional',
  ],
  roundedSubtotals: [
    'Sum of rounded subtotals',
    'Somme des sous-totaux arrondis',
    'Suma de subtotales redondeados',
  ],
  filteredRows: ['Filtered rows', 'Lignes filtrées', 'Filas filtradas'],
  footerTotal: ['Table total', 'Total du tableau', 'Total de la tabla'],
  footerSubtotal: [
    'Group subtotal',
    'Sous-total du groupe',
    'Subtotal del grupo',
  ],
  groupMode: ['Subtotal group', 'Groupe du sous-total', 'Grupo del subtotal'],
  groupKey: ['Group value', 'Valeur du groupe', 'Valor del grupo'],
  currentGroup: ['Current row group', 'Groupe de la ligne', 'Grupo de la fila'],
  fixedGroup: ['Specific group', 'Groupe précis', 'Grupo específico'],
  emptyGroup: ['Unassigned', 'Sans catégorie', 'Sin categoría'],
  decimals: ['Decimal places', 'Décimales', 'Decimales'],
  unrounded: ['No rounding', 'Sans arrondi', 'Sin redondeo'],
  rounding: ['Rounding mode', 'Mode d’arrondi', 'Modo de redondeo'],
  halfUp: [
    'Nearest · ties away from zero',
    'Au plus proche · égalité loin de zéro',
    'Al más cercano · empate lejos de cero',
  ],
  halfEven: [
    'Nearest · ties to even',
    'Au plus proche · égalité au pair',
    'Al más cercano · empate al par',
  ],
  floor: ['Floor', 'Vers le bas', 'Hacia abajo'],
  ceil: ['Ceiling', 'Vers le haut', 'Hacia arriba'],
  trunc: ['Truncate', 'Tronquer vers zéro', 'Truncar hacia cero'],
  formula: ['Formula', 'Formule', 'Fórmula'],
  arithmetic: ['Operation', 'Opération', 'Operación'],
  op_add: ['+ Add', '+ Addition', '+ Suma'],
  op_subtract: ['− Subtract', '− Soustraction', '− Resta'],
  op_multiply: ['× Multiply', '× Multiplication', '× Multiplicación'],
  op_divide: ['÷ Divide', '÷ Division', '÷ División'],
  left: ['Left operand', 'Opérande gauche', 'Operando izquierdo'],
  right: ['Right operand', 'Opérande droite', 'Operando derecho'],
  aggregate: ['Aggregation', 'Agrégation', 'Agregación'],
  source: ['Source column', 'Colonne source', 'Columna de origen'],
  direct: ['Field value', 'Valeur du champ', 'Valor del campo'],
  fixed: ['Fixed value', 'Valeur fixe', 'Valor fijo'],
  sum: ['Sum', 'Somme', 'Suma'],
  average: ['Average', 'Moyenne', 'Media'],
  min: ['Minimum', 'Minimum', 'Mínimo'],
  max: ['Maximum', 'Maximum', 'Máximo'],
  count: ['Row count', 'Nombre de lignes', 'Número de filas'],
  hasDuplicates: [
    'Has duplicates',
    'Contient des doublons',
    'Contiene duplicados',
  ],
  isDuplicate: [
    'This row is duplicated',
    'Cette valeur est en double',
    'Este valor está duplicado',
  ],
  mode: ['When to apply', 'Déclenchement', 'Cuándo aplicar'],
  always: ['Always', 'Toujours', 'Siempre'],
  each: ['Each row of', 'Chaque ligne de', 'Cada fila de'],
  form: ['Form', 'Formulaire', 'Formulario'],
  add: ['Add rule', 'Ajouter une règle', 'Añadir regla'],
  rule: ['Rule', 'Règle', 'Regla'],
  name: ['Name', 'Nom', 'Nombre'],
  priority: ['Priority', 'Priorité', 'Prioridad'],
  manualOnly: ['Action only', 'Par action uniquement', 'Solo por acción'],
  enabled: ['Enabled', 'Activée', 'Activa'],
  when: ['When', 'Quand', 'Cuando'],
  then: ['Then', 'Alors', 'Entonces'],
  else: ['Otherwise', 'Sinon', 'Si no'],
  all: ['All (AND)', 'Toutes (ET)', 'Todas (Y)'],
  any: ['Any (OR)', 'Au moins une (OU)', 'Alguna (O)'],
  not: ['Negate', 'Inverser', 'Negar'],
  condition: ['Condition', 'Condition', 'Condición'],
  group: ['Group', 'Groupe', 'Grupo'],
  action: ['Action', 'Action', 'Acción'],
  remove: ['Remove', 'Supprimer', 'Eliminar'],
  field: ['Field', 'Champ', 'Campo'],
  operand: ['Value', 'Valeur', 'Valor'],
  operator: ['Operator', 'Opérateur', 'Operador'],
  target: ['Target', 'Cible', 'Destino'],
  yes: ['Yes', 'Oui', 'Sí'],
  no: ['No', 'Non', 'No'],
  none: [
    'Add a field to start',
    'Ajoutez un champ pour commencer',
    'Añade un campo para empezar',
  ],
  eq: ['equals', 'égal à', 'igual a'],
  neq: ['differs from', 'différent de', 'distinto de'],
  gt: ['>', '>', '>'],
  gte: ['≥', '≥', '≥'],
  lt: ['<', '<', '<'],
  lte: ['≤', '≤', '≤'],
  empty: ['is empty', 'est vide', 'está vacío'],
  contains: ['contains', 'contient', 'contiene'],
  setVisible: ['Visible', 'Visible', 'Visible'],
  setRequired: ['Required', 'Obligatoire', 'Obligatorio'],
  setReadOnly: ['Read only', 'Lecture seule', 'Solo lectura'],
  setValue: ['Set value', 'Affecter la valeur', 'Asignar valor'],
}
const valueOf = (event: Event) => (event.target as HTMLInputElement).value

export const RuleBuilder = defineComponent({
  name: 'RuleBuilder',
  props: {
    modelValue: { type: Object as PropType<RuleDocument>, required: true },
    fields: { type: Array as PropType<RuleField[]>, required: true },
    activeRuleId: String,
    extensions: Array as PropType<RuleExtension[]>,
    locale: { type: String, default: 'en' },
  },
  emits: { 'update:modelValue': (doc: RuleDocument) => doc.version === '1.0' },
  setup(props, { emit }) {
    return () => {
      const lang = props.locale.startsWith('fr')
        ? 1
        : props.locale.startsWith('es')
          ? 2
          : 0
      const t = (key: string) =>
        Object.prototype.hasOwnProperty.call(labels, key)
          ? labels[key as keyof typeof labels][lang]
          : key
      const registry = createRuleRegistry(props.extensions)
      const doc: RuleDocument = JSON.parse(JSON.stringify(props.modelValue))
      const commit = () => emit('update:modelValue', doc)
      const fields = props.fields.map(({ path, label }) => [
        path,
        label && label !== path ? label + ' (' + path + ')' : path,
      ])
      const scopes = [...new Set(fields.map(([path]) => ruleScope(path)))]
      if (!scopes.length) scopes.push('')
      const scopeLabel = (scope: string) =>
        scope ? t('each') + ' ' + scope.slice(0, -2) : t('form')
      const footers = new Map(
        props.fields.map((f) => [
          f.path,
          f.footers ?? (f.footer ? [f.footer] : []),
        ]),
      )
      const types = new Map(props.fields.map((f) => [f.path, f.type]))
      const type = (path: string) => types.get(path) ?? 'string'
      function button(title: string, run: () => void, disabled = false) {
        return h(
          'button',
          {
            type: 'button',
            disabled,
            onClick: () => {
              run()
              commit()
            },
          },
          title,
        )
      }
      function remove(run: () => void) {
        return h(
          'button',
          {
            type: 'button',
            class: 'fv-remove',
            'aria-label': t('remove'),
            title: t('remove'),
            onClick: () => {
              run()
              commit()
            },
          },
          '×',
        )
      }
      function select(
        label: string,
        current: string,
        options: string[][],
        change: (v: string) => void,
      ) {
        if (label === 'field' || label === 'target' || label === 'source') {
          const reference = (path: string): VariableSource => {
            const [column] = path.split('#')
            return {
              path,
              scope: ruleScope(column) ? 'row' : 'field',
              type: type(column),
            }
          }
          return h(VariablePicker, {
            label: t(label),
            locale: props.locale,
            current: current ? reference(current) : undefined,
            sources: options.map(([path, label]) => ({
              ...reference(path),
              label,
            })),
            onSelect: ({ path }: VariableSource) => {
              change(path)
              commit()
            },
          })
        }
        const known = options.some(([id]) => id === current)
        return h(
          'select',
          {
            'aria-label': t(label),
            value: current,
            'aria-invalid': !known,
            onChange: (e: Event) => {
              change(valueOf(e))
              commit()
            },
          },
          (known ? options : [[current, '⚠ ' + current], ...options]).map(
            ([id, text]) => h('option', { value: id }, text),
          ),
        )
      }
      function input(
        label: string,
        value: Literal,
        change: (v: Literal) => void,
      ) {
        if (typeof value === 'boolean')
          return select(
            label,
            String(value),
            [
              ['true', t('yes')],
              ['false', t('no')],
            ],
            (v) => change(v === 'true'),
          )
        return h('input', {
          'aria-label': t(label),
          type: typeof value === 'number' ? 'number' : 'text',
          step: 'any',
          value,
          onInput: (e: Event) => {
            change(typeof value === 'number' ? Number(valueOf(e)) : valueOf(e))
            commit()
          },
        })
      }
      function initial(kind: string, path: string): Literal {
        if (kind === 'literal') kind = type(path)
        return kind === 'none'
          ? null
          : kind === 'boolean'
            ? true
            : kind === 'number'
              ? 0
              : ''
      }
      function precision(node: {
        rounding?: Rounding
        footerValue?: FooterValueMode
      }) {
        const settings = node.rounding
        return h('div', { class: 'fv-row fv-rounding' }, [
          h('label', [
            t('decimals'),
            select(
              'decimals',
              settings?.decimals.toString() ?? '',
              [
                [
                  '',
                  t(
                    node.footerValue && node.footerValue !== 'raw'
                      ? 'noExtraRounding'
                      : 'unrounded',
                  ),
                ],
                ...Array.from({ length: maxDecimals + 1 }, (_, i) => [
                  String(i),
                  String(i),
                ]),
              ],
              (v) => {
                if (v === '') delete node.rounding
                else node.rounding = { ...settings, decimals: Number(v) }
              },
            ),
          ]),
          settings &&
            select(
              'rounding',
              settings.mode ?? 'halfUp',
              roundingModes.map((mode) => [mode, t(mode)]),
              (v) => (settings.mode = v as RoundingMode),
            ),
        ])
      }
      function controls(scope: string) {
        const targets = fields.filter(([path]) => ruleScope(path) === scope)
        const sources = fields.filter(([path]) => canReadRulePath(scope, path))
        const first = targets[0]?.[0]
        const leaf = (): Condition => ({
          field: first,
          operator: 'eq',
          value: initial('literal', first),
        })
        type Reference = {
          field: string
          aggregate?: Aggregate
          footerId?: string
          footerValue?: FooterValueMode
          group?: Literal
        }
        // The select value is local to the editor. Persist the path and ID separately.
        function sourceKey(ref: Reference) {
          return ref.footerId ? ref.field + '#' + ref.footerId : ref.field
        }
        function selectedFooter(ref: Reference) {
          return footers
            .get(ref.field)
            ?.find((f) => f.footerId === ref.footerId)
        }
        function setSource(ref: Reference, key: string) {
          const [field, footerId] = key.split('#')
          ref.field = field
          if (footerId) ref.footerId = footerId
          else delete ref.footerId
          if (
            ref.aggregate !== 'footerTotal' &&
            ref.aggregate !== 'footerSubtotal'
          )
            delete ref.footerValue
          else if (
            ref.aggregate === 'footerTotal' &&
            (ref.footerValue === 'adjusted' || ref.footerValue === 'adjustment')
          )
            ref.footerValue = 'rounded'
          delete ref.group
          if (ref.aggregate === 'footerSubtotal' && ruleScope(field) !== scope)
            ref.group = initial('literal', selectedFooter(ref)?.groupBy)
        }
        function footerControls(ref: Reference) {
          if (
            ref.aggregate !== 'footerTotal' &&
            ref.aggregate !== 'footerSubtotal'
          )
            return null
          return [
            select(
              'footerValue',
              ref.footerValue ?? 'raw',
              [
                ['raw', t('raw')],
                ['rounded', t('rounded')],
                ...(ref.aggregate === 'footerSubtotal'
                  ? [
                      ['adjusted', t('adjusted')],
                      ['adjustment', t('adjustment')],
                    ]
                  : []),
              ],
              (value) => {
                ref.footerValue = value as FooterValueMode
              },
            ),
            groupControl(ref),
          ]
        }
        function groupControl(ref: Reference) {
          const groupBy = selectedFooter(ref)?.groupBy
          if (ref.aggregate !== 'footerSubtotal' || !groupBy) return null
          const current = ruleScope(ref.field) === scope
          return h('div', { class: 'fv-row' }, [
            select(
              'groupMode',
              ref.group === undefined
                ? 'current'
                : ref.group === null
                  ? 'empty'
                  : 'fixed',
              [
                ...(current ? [['current', t('currentGroup')]] : []),
                ['fixed', t('fixedGroup') + ' · ' + groupBy],
                ['empty', t('emptyGroup')],
              ],
              (mode) => {
                if (mode === 'current') delete ref.group
                else
                  ref.group =
                    mode === 'empty' ? null : initial('literal', groupBy)
              },
            ),
            ref.group != null &&
              input('groupKey', ref.group, (v) => (ref.group = v)),
          ])
        }
        function row(item: Extract<Condition, { field: string }> | RuleAction) {
          const condition = 'field' in item
          const path = condition ? item.field : item.target
          const definitions = condition ? registry.operators : registry.actions
          const key = condition ? item.operator : item.action
          const kind = definitions.get(key)?.kind
          const calculated = isAggregateValue(item.value)
            ? item.value
            : undefined
          const operation = condition ? item.aggregate : calculated?.aggregate
          const result =
            condition && operation ? aggregateKinds[operation] : type(path)
          const columns = (op: Aggregate) =>
            fields
              .filter(
                ([field]) =>
                  canAggregate(scope, field, op) &&
                  (op === 'count' ||
                    aggregateKinds[op] === 'boolean' ||
                    type(field) === 'number') &&
                  (condition || item.action !== 'setValue' || field !== path),
              )
              .flatMap(([field, label]) => {
                if (op !== 'footerTotal' && op !== 'footerSubtotal')
                  return [[field, label]]
                const entries = footers.get(field) ?? []
                const available = entries.filter((f) =>
                  op === 'footerTotal'
                    ? f.scope !== 'subtotal'
                    : f.scope !== 'total' && !!f.groupBy,
                )
                return available.map((footer) => {
                  const fromGroups =
                    op === 'footerTotal' &&
                    footer.totalSource === 'roundedSubtotals' &&
                    !!footer.groupBy &&
                    footer.scope !== 'total'
                  const filter =
                    (op === 'footerTotal' && !fromGroups
                      ? footer.totalFilter
                      : footer.subtotalFilter) ?? footer.filter
                  const key = sourceKey({ field, footerId: footer.footerId })
                  const caption =
                    (footer.label || label) +
                    ' · ' +
                    t(footer.aggregate) +
                    (fromGroups ? ' · ' + t('roundedSubtotals') : '') +
                    (filter &&
                    (filter.conditions.length || filter.mode === 'any')
                      ? ' · ' + t('filteredRows')
                      : '')
                  const duplicate = available.some(
                    (other) =>
                      other !== footer &&
                      other.label === footer.label &&
                      other.aggregate === footer.aggregate,
                  )
                  const position =
                    duplicate && footer.footerId
                      ? ' · ' +
                        (entries
                          .filter((entry) => entry.footerId)
                          .indexOf(footer) +
                          1)
                      : ''
                  return [key, caption + position + ' (' + field + ')']
                })
              })
          const options = (Object.keys(aggregateKinds) as Aggregate[]).filter(
            (op) =>
              (condition ||
                (kind === 'literal' && type(path) === aggregateKinds[op]) ||
                (kind === 'boolean' && aggregateKinds[op] === 'boolean')) &&
              columns(op).length,
          )
          const comparisons = options.filter(
            (op) => op === 'footerTotal' || op === 'footerSubtotal',
          )
          const formula = isFormula(item.value) ? item.value : undefined
          const allowFormula = condition
            ? result === 'number' && (kind === 'literal' || kind === 'number')
            : key === 'setValue' && result === 'number'
          const numericFields = sources.filter(
            ([id]) => type(id) === 'number' && (condition || id !== path),
          )
          function newFormula(): Formula {
            const source = (i: number) =>
              numericFields[i] ? { field: numericFields[i][0] } : 0
            return { formula: 'add', left: source(0), right: source(1) }
          }
          function editFormula(node: Formula, depth = 1): VNodeChild {
            function operand(side: 'left' | 'right'): VNodeChild {
              const value = node[side]
              const fixed = typeof value === 'number'
              const nested = isFormula(value)
              const current = fixed
                ? 'fixed'
                : nested
                  ? 'formula'
                  : (value.aggregate ?? 'field:' + value.field)
              const aggregates = options.filter(
                (op) => aggregateKinds[op] === 'number',
              )
              return h('div', { class: 'fv-row' }, [
                select(
                  side,
                  current,
                  [
                    ...numericFields.map(([id, label]) => [
                      'field:' + id,
                      label,
                    ]),
                    ['fixed', t('fixed')],
                    ...(depth < maxFormulaDepth
                      ? [['formula', t('formula')]]
                      : []),
                    ...aggregates.map((op) => [op, t(op)]),
                  ],
                  (v) => {
                    if (v === 'fixed') node[side] = 0
                    else if (v === 'formula') node[side] = newFormula()
                    else if (v.startsWith('field:'))
                      node[side] = { field: v.slice(6) }
                    else {
                      const source = {
                        aggregate: v,
                        field: columns(v as Aggregate)[0][0],
                      } as Extract<Operand, { field: string }>
                      setSource(source, source.field)
                      node[side] = source
                    }
                  },
                ),
                fixed
                  ? input('operand', value, (v) => (node[side] = Number(v)))
                  : nested
                    ? editFormula(value, depth + 1)
                    : value.aggregate &&
                      select(
                        'source',
                        sourceKey(value),
                        columns(value.aggregate),
                        (v) => {
                          setSource(value, v)
                        },
                      ),
                !fixed && !nested && footerControls(value),
                !fixed &&
                  !nested &&
                  canRound(value.aggregate) &&
                  precision(value),
              ])
            }
            return h('div', { class: 'fv-row fv-formula' }, [
              operand('left'),
              select(
                'arithmetic',
                node.formula,
                operations.map((op) => [op, t('op_' + op)]),
                (v) => (node.formula = v as Operation),
              ),
              operand('right'),
              precision(node),
            ])
          }
          const picker =
            operation || options.length
              ? select(
                  'aggregate',
                  operation ?? '',
                  [
                    ['', t(condition ? 'direct' : 'fixed')],
                    ...options.map((op) => [op, t(op)]),
                  ],
                  (v) => {
                    const op = v as Aggregate
                    const choices = op ? columns(op) : sources
                    const old = condition
                      ? sourceKey(item)
                      : calculated && sourceKey(calculated)
                    const field =
                      choices.find(([id]) => id === old)?.[0] ?? choices[0]?.[0]
                    if (condition) {
                      if (!canRound(op)) delete item.rounding
                      if (op) item.aggregate = op
                      else delete item.aggregate
                      setSource(item, field)
                      item.operator = 'eq'
                      item.value = initial(
                        op ? aggregateKinds[op] : 'literal',
                        field,
                      )
                    } else {
                      item.value = op
                        ? { aggregate: op, field }
                        : initial(kind, path)
                      if (isAggregateValue(item.value))
                        setSource(item.value, item.value.field)
                    }
                  },
                )
              : null
          return [
            condition && picker,
            select(
              condition ? 'field' : 'target',
              condition ? sourceKey(item) : path,
              condition ? (operation ? columns(operation) : sources) : targets,
              (v) => {
                if (condition) {
                  setSource(item, v)
                  if (
                    operation ||
                    ((formula || calculated) && type(v) === 'number')
                  )
                    return
                  if (
                    (kind === 'number' || kind === 'string') &&
                    type(v) !== kind
                  ) {
                    item.operator = 'eq'
                    item.value = initial('literal', v)
                  }
                } else item.target = v
                if (kind === 'literal' || calculated)
                  item.value = initial(kind, v)
              },
            ),
            condition && footerControls(item),
            condition && canRound(operation) && precision(item),
            select(
              condition ? 'operator' : 'action',
              key,
              [...definitions]
                .filter(
                  ([id, d]) =>
                    !condition ||
                    id === key ||
                    d.kind === 'literal' ||
                    d.kind === 'none' ||
                    result === d.kind,
                )
                .map(([id, d]) => [id, d.label ?? t(id)]),
              (v) => {
                if (condition) item.operator = v
                else item.action = v
                const next = definitions.get(v)!.kind
                if (
                  condition &&
                  (formula || calculated) &&
                  (next === 'number' || next === 'literal')
                )
                  return
                item.value = initial(
                  next === 'literal' && condition ? result : next,
                  path,
                )
              },
            ),
            !condition && !formula && picker,
            condition &&
              !formula &&
              allowFormula &&
              (comparisons.length > 0 || calculated) &&
              select(
                'comparison',
                calculated?.aggregate ?? '',
                [['', t('fixed')], ...comparisons.map((op) => [op, t(op)])],
                (v) => {
                  if (!v) {
                    item.value = 0
                    return
                  }
                  const aggregate = v as FooterValue['aggregate']
                  item.value = { aggregate, field: columns(aggregate)[0][0] }
                  setSource(item.value, item.value.field)
                },
              ),
            formula
              ? editFormula(formula)
              : calculated
                ? select(
                    'source',
                    sourceKey(calculated),
                    columns(calculated.aggregate),
                    (v) => {
                      setSource(calculated, v)
                    },
                  )
                : kind !== 'none' &&
                  input(
                    'operand',
                    item.value as Literal,
                    (v) => (item.value = v),
                  ),
            calculated && footerControls(calculated),
            calculated &&
              canRound(calculated.aggregate) &&
              precision(calculated),
            (allowFormula || formula) &&
              button(t(formula ? 'fixed' : 'formula'), () => {
                item.value = formula ? initial('number', path) : newFormula()
              }),
          ]
        }
        function expression(
          node: Condition,
          replace: (c: Condition) => void,
          del?: () => void,
        ): VNodeChild {
          if ('always' in node)
            return h('div', { class: 'fv-row' }, [
              button(t('always'), () => replace(leaf()), !first),
              del && remove(del),
            ])
          const inner = 'not' in node ? node.not : node
          const children =
            'all' in inner ? inner.all : 'any' in inner ? inner.any : null
          const wrap = (v: Condition): Condition =>
            'not' in node ? { not: v } : v
          return h('div', { class: 'fv-condition' }, [
            h('div', { class: 'fv-row' }, [
              h('label', [
                h('input', {
                  type: 'checkbox',
                  checked: 'not' in node,
                  onChange: () => {
                    replace('not' in node ? inner : { not: node })
                    commit()
                  },
                }),
                t('not'),
              ]),
              ...(children
                ? [
                    select(
                      'group',
                      'all' in inner ? 'all' : 'any',
                      [
                        ['all', t('all')],
                        ['any', t('any')],
                      ],
                      (v) =>
                        replace(
                          wrap(
                            v === 'all' ? { all: children } : { any: children },
                          ),
                        ),
                    ),
                  ]
                : 'field' in inner
                  ? row(inner)
                  : [expression(inner, (v) => replace(wrap(v)))]),
              del && remove(del),
            ]),
            ...(children
              ? children.map((child, i) =>
                  expression(
                    child,
                    (v) => (children[i] = v),
                    children.length > 1
                      ? () => children.splice(i, 1)
                      : undefined,
                  ),
                )
              : []),
            children &&
              h('div', { class: 'fv-row' }, [
                button(
                  '+ ' + t('condition'),
                  () => children.push(leaf()),
                  !first,
                ),
                button(
                  '+ ' + t('group'),
                  () => children.push({ any: [leaf()] }),
                  !first,
                ),
              ]),
          ])
        }
        function branch(
          key: 'then' | 'else',
          items: RuleAction[],
          save: (v: RuleAction[]) => void,
        ) {
          return h('fieldset', { 'data-branch': key }, [
            h('legend', t(key)),
            ...items.map((item, i) =>
              h('div', { class: 'fv-row' }, [
                ...row(item),
                (items.length > 1 || key === 'else') &&
                  remove(() => items.splice(i, 1)),
              ]),
            ),
            button(
              '+ ' + t('action'),
              () =>
                save([
                  ...items,
                  { action: 'setVisible', target: first, value: true },
                ]),
              !first,
            ),
          ])
        }
        function add() {
          let n = doc.rules.length + 1
          while (doc.rules.some((rule) => rule.id === 'rule-' + n)) n++
          doc.rules.push({
            id: 'rule-' + n,
            name: t('rule') + ' ' + n,
            priority: 0,
            enabled: true,
            when: { all: [leaf()] },
            then: [
              {
                action: 'setVisible',
                target: targets[1]?.[0] ?? first,
                value: true,
              },
            ],
          })
        }
        return { expression, branch, add, first, leaf }
      }
      return h('div', { class: 'fv-rule-builder' }, [
        !fields.length && h('p', t('none')),
        ...doc.rules.map((rule, i) => {
          if (
            props.activeRuleId !== undefined &&
            props.activeRuleId !== rule.id
          )
            return null
          const scope = ruleScope(rule.then[0].target)
          const { expression, branch, leaf } = controls(scope)
          return h('section', { key: rule.id }, [
            (scope || scopes.length > 1) && h('strong', scopeLabel(scope)),
            h('div', { class: 'fv-row fv-rule-heading' }, [
              input('name', rule.name, (v) => (rule.name = String(v))),
              h('label', [
                h('input', {
                  type: 'checkbox',
                  checked: rule.enabled !== false,
                  onChange: () => {
                    rule.enabled = rule.enabled === false
                    commit()
                  },
                }),
                t('enabled'),
              ]),
              h('label', [
                h('input', {
                  type: 'checkbox',
                  'data-rule-manual': '',
                  checked: rule.mode === 'manual',
                  onChange: () => {
                    if (rule.mode === 'manual') delete rule.mode
                    else rule.mode = 'manual'
                    commit()
                  },
                }),
                t('manualOnly'),
              ]),
              h('label', [
                t('priority'),
                input(
                  'priority',
                  rule.priority ?? 0,
                  (v) => (rule.priority = Number(v)),
                ),
              ]),
              remove(() => doc.rules.splice(i, 1)),
            ]),
            h('fieldset', { 'data-branch': 'when' }, [
              h('legend', t('when')),
              select(
                'mode',
                'always' in rule.when ? 'always' : 'condition',
                [
                  ['condition', t('condition')],
                  ['always', t('always')],
                ],
                (v) => {
                  rule.when =
                    v === 'always' ? { always: true } : { all: [leaf()] }
                },
              ),
              !('always' in rule.when) &&
                expression(rule.when, (v) => (rule.when = v)),
            ]),
            branch('then', rule.then, (v) => (rule.then = v)),
            !('always' in rule.when) &&
              branch('else', rule.else ?? [], (v) => (rule.else = v)),
          ])
        }),
        h(
          'div',
          { class: 'fv-row' },
          scopes.map((scope) => {
            const { add, first } = controls(scope)
            return button(
              '+ ' +
                t('add') +
                (scope || scopes.length > 1 ? ' · ' + scopeLabel(scope) : ''),
              add,
              !first,
            )
          }),
        ),
      ])
    }
  },
})
