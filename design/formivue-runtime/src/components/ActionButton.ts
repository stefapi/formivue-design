import {
  defineComponent,
  h,
  inject,
  provide,
  ref,
  shallowRef,
  watch,
  onBeforeUnmount,
  nextTick,
  useId,
  type Component,
  type InjectionKey,
  type PropType,
} from 'vue'
import { useActionFeedback } from './actionFeedback'
import { Button as Control } from '@formivue-design/vue-ui'
import { useField, useFieldSchema, useForm } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import {
  createActionEngine,
  navigationKey,
  registerFlowActions,
  type NavigationScope,
  type ActionDocument,
  type ActionLibrary,
  type ActionType,
  type ActionStep,
  type ActionEngine,
  type ActionExecution,
  type ActionRegistry,
  type ActionAuthorization,
  type ActionInvocation,
  type ActionTarget,
} from '@formivue/actions'
import {
  registerFormActions,
  type FormActionOptions,
} from '@formivue/actions/form'
import {
  ArrowRightIcon,
  CheckIcon,
  ClipboardCheckIcon,
  DownloadIcon,
  LoaderCircleIcon,
  PlusIcon,
  RotateCcwIcon,
  SaveIcon,
  SendIcon,
  Trash2Icon,
} from '@lucide/vue'

const icons = {
  ClipboardCheck: ClipboardCheckIcon,
  Send: SendIcon,
  RotateCcw: RotateCcwIcon,
  Check: CheckIcon,
  Save: SaveIcon,
  Plus: PlusIcon,
  ArrowRight: ArrowRightIcon,
  Download: DownloadIcon,
  Trash2: Trash2Icon,
}
export const buttonIcons = ['none', ...Object.keys(icons)]
export const buttonVariants = [
  'primary',
  'default',
  'text',
  'link',
  'danger',
] as const
export const buttonSizes = ['small', 'middle', 'large'] as const
export const buttonPresets = {
  Button: {
    variant: 'default',
    icon: 'ClipboardCheck',
    command: 'form.validate',
    labels: ['Validate', 'Vérifier', 'Comprobar'],
  },
  Submit: {
    variant: 'primary',
    icon: 'Send',
    command: 'form.submit',
    labels: ['Submit', 'Envoyer', 'Enviar'],
  },
  Reset: {
    variant: 'text',
    icon: 'RotateCcw',
    command: 'form.reset',
    labels: ['Reset', 'Réinitialiser', 'Restablecer'],
  },
} as const
export type ButtonKind = keyof typeof buttonPresets
export function buttonActions(kind: ButtonKind): ActionDocument {
  return {
    version: 1,
    events: { click: [{ id: 'default', type: buttonPresets[kind].command }] },
  }
}

type Session = {
  feedback: ReturnType<typeof useActionFeedback>
  start: (target: ActionTarget) => void
  library: () => ActionLibrary | undefined
  policy: () => { restricted: boolean; authorize?: ActionAuthorization }
  engine: () => ActionEngine
  locale: () => string
  read: () => ActionInvocation['read']
  report: (
    target: ActionTarget,
    result: ActionExecution,
    kind: ButtonKind,
    command?: ActionType,
  ) => void
}
const sessionKey: InjectionKey<Session> = Symbol('FormivueActions')

/** Mount under FormProvider. The canvas never installs this provider. */
export const FormActionProvider = defineComponent({
  name: 'FormActionProvider',
  inheritAttrs: false,
  props: {
    locale: String,
    options: Object as PropType<FormActionOptions<any>>,
    registry: Object as PropType<ActionRegistry>,
    restricted: Boolean,
    authorize: Function as PropType<ActionAuthorization>,
    library: Object as PropType<ActionLibrary>,
    read: Function as PropType<ActionInvocation['read']>,
  },
  emits: {
    start: () => true,
    result: (result: ActionExecution, kind: ButtonKind, command?: ActionType) =>
      !!result?.status &&
      kind in buttonPresets &&
      (command === undefined || typeof command === 'string'),
  },
  setup(props, { slots, emit }) {
    const form = useForm()
    const feedback = useActionFeedback(() => props.locale)
    const Feedback = () => feedback.render()
    const active = shallowRef<ActionEngine>()
    const policy = () => ({
      restricted: props.restricted,
      authorize: props.authorize,
    })
    watch(
      [
        form,
        () => props.registry,
        () => props.options,
        () => props.library,
        policy,
      ],
      ([current, registry, options, library], _, cleanup) => {
        const engine = createActionEngine({ registry, library, ...policy() })
        registerFormActions(engine.registry, current, options)
        const release = feedback.bind(engine.registry, current)
        active.value = engine
        cleanup(() => {
          engine.dispose()
          release()
        })
      },
      { immediate: true, flush: 'sync' },
    )
    provide(sessionKey, {
      feedback,
      policy,
      start: (target) => {
        feedback.clearResult(target)
        emit('start')
      },
      library: () => props.library,
      engine: () => active.value,
      locale: () => props.locale,
      read: () => props.read,
      report: (target, result, kind, command) => {
        feedback.report(result, target)
        emit('result', result, kind, command)
      },
    })
    return () => [slots.default?.(), h(Feedback)]
  },
})

function canCancel(
  steps: ActionStep[] = [],
  library?: ActionLibrary,
  visited = new Set<string>(),
): boolean {
  return steps.some((step) => {
    if (step.type === 'action.call' && library && !visited.has(step.action)) {
      visited.add(step.action)
      const action = library.actions.find((item) => item.id === step.action)
      return action && canCancel(action.steps, library, visited)
    }
    if (
      step.type === 'connector.run' ||
      step.type === 'host.call' ||
      step.type === 'workflow.refresh'
    )
      return true
    if (step.type === 'condition')
      return (
        canCancel(step.then, library, visited) ||
        canCancel(step.else, library, visited)
      )
    if (
      step.type === 'try' &&
      (canCancel(step.catch, library, visited) ||
        canCancel(step.finally, library, visited))
    )
      return true
    return 'steps' in step && canCancel(step.steps, library, visited)
  })
}
export function createActionButton(
  kind: ButtonKind,
  canvasLocale?: () => string,
): Component {
  const preset = buttonPresets[kind]
  const defaults = buttonActions(kind)
  return observer(
    defineComponent({
      name: 'Formivue' + kind,
      inheritAttrs: false,
      props: {
        label: String,
        variant: String,
        size: String,
        block: Boolean,
        icon: String,
        iconPosition: String,
        disabled: Boolean,
      },
      setup(props, { attrs }) {
        const session = canvasLocale ? undefined : inject(sessionKey, undefined)
        const navigation =
          session && inject<NavigationScope>(navigationKey, undefined)
        const scoped = shallowRef<ActionEngine>()
        if (navigation)
          watch(
            session.engine,
            (parent, _, cleanup) => {
              if (
                parent.registry.resolve('flow.next') ||
                parent.registry.resolve('flow.previous') ||
                parent.registry.resolve('flow.goTo')
              ) {
                scoped.value = undefined
                return
              }
              const engine = createActionEngine({
                registry: parent.registry,
                ...session.policy(),
                library: session.library(),
              })
              registerFlowActions(engine.registry, navigation)
              scoped.value = engine
              cleanup(() => engine.dispose())
            },
            { immediate: true, flush: 'sync' },
          )
        const currentEngine = () => scoped.value ?? session?.engine()
        const schema = useFieldSchema()
        const field = useField()
        const descriptionId = useId()
        const pending = ref(0)
        const outcome = ref<ActionExecution['status']>()
        let latest = 0
        if (session)
          watch(session.engine, () => {
            latest++
            outcome.value = undefined
          })
        const controller = new AbortController()
        onBeforeUnmount(() => controller.abort())
        return () => {
          const locale = (canvasLocale?.() ?? session?.locale() ?? 'en').split(
            '-',
          )[0]
          const label =
            (typeof props.label === 'string' && props.label.trim()) ||
            preset.labels[locale === 'fr' ? 1 : locale === 'es' ? 2 : 0]
          const definition: ActionDocument =
            schema.value?.['x-actions'] ?? defaults
          const current = field.value
          const address = current?.address.toString()
          const engine = currentEngine()
          // A blur-only button may validate, never submit or mutate data on focus loss.
          const blur = definition.events.blur
          const validateOnBlur =
            !definition.events.click &&
            blur?.length === 1 &&
            (blur[0].type === 'form.validate' ||
              blur[0].type === 'field.validate')
          const trigger = validateOnBlur ? 'blur' : 'click'
          const steps = definition.events[trigger]
          const target = {
            event: trigger as 'click' | 'blur',
            nodeId: schema.value?.['x-designable-id'] || address,
            rowId: current?.indexes.length ? address : undefined,
          }
          const busy = pending.value > 0
          const confirming = busy && session?.feedback.confirming(target)
          const issue = !canvasLocale && engine?.check(definition, target)
          const explanation = issue
            ? session.feedback.t(
                issue.code === 'denied' ? 'denied' : 'unavailable',
              )
            : undefined
          const disabled =
            props.disabled ||
            current?.editable === false ||
            (!canvasLocale && (!engine || !!issue)) ||
            (busy && (definition.policy ?? 'drop') === 'drop')
          const activate = async (event: Event) => {
            // Native activation covers keyboard and implicit submit. Only the engine commits.
            if (event.type === 'click') event.preventDefault()
            if (event.type !== trigger) return
            if (disabled || !engine || controller.signal.aborted) return
            // Native and programmatic clicks may arrive before the disabled prop renders.
            if (pending.value && (definition.policy ?? 'drop') === 'drop')
              return
            const activation = ++latest
            const source = event.currentTarget as HTMLElement
            pending.value++
            session.start(target)
            try {
              const result = await engine.dispatch(definition, {
                ...target,
                signal: controller.signal,
                read: session.read(),
                isCurrent: () =>
                  !controller.signal.aborted &&
                  field.value === current &&
                  current.form.fields[address] === current &&
                  current.address.toString() === address,
              })
              if (
                !controller.signal.aborted &&
                currentEngine() === engine &&
                (activation === latest ||
                  definition.policy === 'queue' ||
                  definition.policy === 'parallel')
              ) {
                outcome.value = result.status
                session.report(
                  target,
                  result,
                  kind,
                  steps?.length === 1 ? steps[0].type : undefined,
                )
              }
            } finally {
              pending.value--
              if (
                outcome.value === 'cancelled' &&
                source?.isConnected &&
                source.ownerDocument.activeElement === source.ownerDocument.body
              )
                nextTick(() => source.focus())
            }
          }
          const icon = props.icon ?? preset.icon
          const glyph = busy
            ? LoaderCircleIcon
            : Object.prototype.hasOwnProperty.call(icons, icon)
              ? icons[icon]
              : undefined
          const variant =
            buttonVariants.find((v) => v === props.variant) ?? preset.variant
          const size = buttonSizes.find((v) => v === props.size) ?? 'middle'
          const button = h(
            Control,
            {
              type: variant === 'danger' ? 'primary' : variant,
              size,
              block: props.block,
              htmlType: canvasLocale
                ? 'button'
                : kind === 'Submit'
                  ? 'submit'
                  : kind === 'Reset'
                    ? 'reset'
                    : 'button',
              'data-action-button': kind,
              'data-action-state': canvasLocale
                ? undefined
                : confirming
                  ? 'confirming'
                  : busy
                    ? 'running'
                    : disabled
                      ? 'disabled'
                      : (outcome.value ?? 'idle'),
              title: explanation ?? attrs.title,
              'aria-describedby':
                [attrs['aria-describedby'], explanation && descriptionId]
                  .filter(Boolean)
                  .join(' ') || undefined,
              'data-action-variant': variant,
              'data-designer-node-id': attrs['data-designer-node-id'],
              'aria-label': attrs['aria-label'],
              'aria-busy': busy || undefined,
              'aria-disabled': canvasLocale || disabled ? true : undefined,
              id: attrs.id,
              style: attrs.style,
              class: [
                'rounded-lg font-semibold transition-colors',
                variant === 'danger' &&
                  'bg-destructive text-white hover:bg-destructive/90',
                variant === 'primary' && 'shadow-sm',
                attrs.class,
              ],
              tabindex: canvasLocale ? -1 : undefined,
              disabled: !canvasLocale && disabled,
              onBlur: !canvasLocale && validateOnBlur ? activate : undefined,
              onClick: canvasLocale ? undefined : activate,
            },
            () => [
              glyph &&
                h(glyph, {
                  'aria-hidden': 'true',
                  focusable: 'false',
                  class: [
                    busy && 'motion-safe:animate-spin',
                    props.iconPosition === 'end' && 'order-last',
                  ],
                }),
              h('span', label),
              busy &&
                h(
                  'span',
                  { class: 'sr-only' },
                  session.feedback.t(confirming ? 'question' : 'running'),
                ),
            ],
          )
          if (canvasLocale || !engine) return button
          const cancelable = canCancel(steps, session.library())
          const description = h(
            'span',
            {
              id: descriptionId,
              class: 'sr-only',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            },
            explanation ??
              (busy
                ? session.feedback.t(confirming ? 'question' : 'running')
                : outcome.value === 'success'
                  ? label + ' · ' + session.feedback.t('success')
                  : ''),
          )
          if (!cancelable) return [button, description]
          const cancel =
            locale === 'fr'
              ? 'Annuler'
              : locale === 'es'
                ? 'Cancelar'
                : 'Cancel'
          return h(
            'span',
            {
              class: [
                props.block ? 'flex' : 'inline-flex',
                'items-center gap-2',
              ],
            },
            [
              button,
              description,
              busy &&
                !confirming &&
                h(
                  Control,
                  {
                    htmlType: 'button',
                    size,
                    type: 'text',
                    'data-action-cancel-request': '',
                    'aria-label': cancel + ' · ' + label,
                    onClick: () => engine.cancel(target),
                  },
                  () => cancel,
                ),
            ],
          )
        }
      },
    }),
  )
}
export const Button = createActionButton('Button')
export const Submit = createActionButton('Submit')
export const Reset = createActionButton('Reset')
