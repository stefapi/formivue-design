import { hostChoice, isHostStep } from './host'
import { defineComponent, h, ref, type PropType } from 'vue'
import { ExpressionBuilder } from '@formivue-design/formivue-setters/expressions'
import type { Expression, ExpressionType } from '@formivue/shared/expressions'
import {
  actionStateType,
  actionStateKeys,
  allowedState,
  isActionFieldPath,
  type ActionStep,
} from '@formivue/actions'
import type { VariableSource } from '@formivue-design/structure-editor'
import { parameters, targetType } from './parameters'
import type { Context } from './model'
import { TargetPicker, type Choice } from './TargetPicker'
import { language, translate } from './labels'

const stateLabels: Record<string, string[]> = {
  display: ['Display', 'Affichage', 'Visualización'],
  visible: ['Visible', 'Visible', 'Visible'],
  hidden: ['Hidden', 'Masqué', 'Oculto'],
  disabled: ['Disabled', 'Désactivé', 'Desactivado'],
  readOnly: ['Read only', 'Lecture seule', 'Solo lectura'],
  readPretty: ['Read view', 'Vue de consultation', 'Vista de lectura'],
  editable: ['Editable', 'Modifiable', 'Editable'],
  pattern: ['Interaction mode', 'Mode d’interaction', 'Modo de interacción'],
  required: ['Required', 'Obligatoire', 'Obligatorio'],
  title: ['Title', 'Titre', 'Título'],
  description: ['Description', 'Description', 'Descripción'],
}
function initialState(key: string): Expression {
  if (key === 'display') return { kind: 'literal', value: 'visible' }
  if (key === 'pattern') return { kind: 'literal', value: 'editable' }
  return initial(actionStateType(key))
}
export function initial(type?: ExpressionType): Expression {
  return {
    kind: 'literal',
    value: type === 'boolean' ? false : type === 'number' ? 0 : '',
  }
}
export const ParameterEditor = defineComponent({
  name: 'ActionParameters',
  props: {
    step: { type: Object as PropType<ActionStep>, required: true },
    context: { type: Object as PropType<Context>, required: true },
    sources: { type: Array as PropType<VariableSource[]>, required: true },
  },
  emits: {
    change: (value: ActionStep) => !!value,
    invalid: (flag: boolean) => typeof flag === 'boolean',
  },
  setup(props, { emit }) {
    const name = ref('')
    const invalid = ref<string>()
    return () => {
      const { context, step } = props
      const t = translate(context.locale)
      const params = parameters(step, context)
      const patch = step.type === 'form.patch'
      const comment =
        step.type === 'workflow.approve' ||
        step.type === 'workflow.return' ||
        step.type === 'workflow.reject'
      const input = [
        'connector.run',
        'host.emit',
        'host.call',
        'action.call',
      ].includes(step.type)
      const connector =
        step.type === 'connector.run' &&
        context.connectors?.find((item) => item.id === step.connector)
      const host =
        step.type === 'action.call'
          ? context.globals?.find((a) => a.id === step.action)
          : isHostStep(step) && hostChoice(step, context.host)
      const state = step.type === 'field.setState'
      const paramLabel = (key: string) =>
        state && actionStateKeys.includes(key)
          ? (stateLabels[key]?.[language(context.locale)] ?? key)
          : key
      const names = state
        ? actionStateKeys.filter(
            (key) =>
              !Object.prototype.hasOwnProperty.call(step.state, key) &&
              allowedState({
                ...step.state,
                [key]: initialState(key),
              }),
          )
        : host
          ? Object.keys(host.inputs ?? {}).filter(
              (key) => !params.some((p) => p.key === key),
            )
          : connector
            ? connector.parameters.filter(
                (key) => !params.some((p) => p.key === key),
              )
            : undefined
      if (!patch && !comment && !input && !state) return h('p', t('readonly'))
      const property = patch ? 'values' : state ? 'state' : 'input'
      function change(key: string, expr?: Expression) {
        const updated = { ...step }
        if (
          updated.type === 'workflow.approve' ||
          updated.type === 'workflow.return' ||
          updated.type === 'workflow.reject'
        ) {
          if (expr) updated.comment = expr
          else delete updated.comment
        } else {
          const map = Object.fromEntries(
            params.filter((p) => p.key !== key).map((p) => [p.key, p.expr]),
          )
          if (expr) map[key] = expr
          if (input && !Object.keys(map).length)
            Reflect.deleteProperty(updated, property)
          else Object.assign(updated, { [property]: map })
        }
        emit('change', updated)
      }
      const key = comment ? 'comment' : name.value.trim()
      const choices = context.fields.filter(
        (f) =>
          targetType(f.path, context) && !params.some((p) => p.key === f.path),
      )
      const missing = (key: string) =>
        patch
          ? !targetType(key, context)
          : host
            ? !Object.prototype.hasOwnProperty.call(host.inputs ?? {}, key)
            : connector
              ? !connector.parameters.includes(key)
              : state
                ? !actionStateKeys.includes(key)
                : false
      const available: Choice[] = patch
        ? choices.map((f) => [f.path, f.label + ' · ' + f.path])
        : names?.map((key) => [key, paramLabel(key)])
      const label = patch
        ? t('field')
        : state
          ? t('stateProperty')
          : connector
            ? t('override')
            : t('param')
      return h('div', { class: 'fv-actions-controls' }, [
        ...params.map((param) =>
          h(
            'section',
            {
              key: param.key,
              inert: !!invalid.value && invalid.value !== param.key,
            },
            [
              h('div', { class: 'fv-param-name' }, [
                h('strong', comment ? t('comment') : paramLabel(param.key)),
                h('small', t(param.expected ?? 'unknown')),
              ]),
              missing(param.key) &&
                h(
                  'small',
                  { class: 'fv-step-error', role: 'alert' },
                  t(patch ? 'missingTarget' : 'missingParam') +
                    ' · ' +
                    param.key,
                ),
              h(ExpressionBuilder, {
                locale: context.locale,
                sources: props.sources,
                expectedType: param.expected,
                modelValue: param.expr,
                onSourceInvalid: (flag: boolean) => {
                  invalid.value = flag ? param.key : undefined
                  emit('invalid', flag)
                },
                'onUpdate:modelValue': (value: Expression) =>
                  change(param.key, value),
              }),
              !(
                host &&
                Object.prototype.hasOwnProperty.call(
                  host.inputs ?? {},
                  param.key,
                )
              ) &&
                (!state || params.length > 1 || missing(param.key)) &&
                h(
                  'button',
                  {
                    type: 'button',
                    disabled: !!invalid.value,
                    onClick: () => change(param.key),
                  },
                  t('remove'),
                ),
            ],
          ),
        ),
        (names === undefined || names.length > 0) &&
          (step.type !== 'connector.run' || !context.connectors || connector) &&
          (!comment || !params.length) &&
          h('div', { class: 'fv-actions-controls', inert: !!invalid.value }, [
            !comment &&
              (available
                ? h(TargetPicker, {
                    control: 'parameter',
                    'data-action-param': '',
                    label,
                    locale: context.locale,
                    current: name.value,
                    choices: [['', t('chooseHost')], ...available],
                    onChoose: (value: string) => {
                      name.value = value
                    },
                  })
                : h('label', [
                    label,
                    h('input', {
                      'data-action-param': '',
                      value: name.value,
                      onInput: (event: Event) => {
                        name.value = (event.target as HTMLInputElement).value
                      },
                    }),
                  ])),
            h(
              'button',
              {
                type: 'button',
                'data-action-add-param': '',
                disabled:
                  !isActionFieldPath(key) ||
                  (names && !names.includes(key)) ||
                  params.some((p) => p.key === key) ||
                  (patch && !targetType(key, context)),
                onClick: () => {
                  change(
                    key,
                    state
                      ? initialState(key)
                      : initial(
                          patch
                            ? targetType(key, context)
                            : host
                              ? host.inputs[key]
                              : 'string',
                        ),
                  )
                  name.value = ''
                },
              },
              t(comment ? 'comment' : 'addParam'),
            ),
          ]),
      ])
    }
  },
})
