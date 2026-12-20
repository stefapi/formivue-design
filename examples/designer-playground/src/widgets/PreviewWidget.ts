import type { WorkflowActionBinding } from '@formivue/workflow'
// Phase 7 (7.1) — port de formivue/antd/playground/widgets/PreviewWidget :
// rendu réel du schéma (vue PREVIEW). L'ère montait @formivue/antd (Form +
// createSchemaField) ; la pile headless (V1) rend les bindings réelles de la
// carte `Materials` (@formivue-design/formivue-vue, phase 4) sous FormProvider du
// fork, l'enveloppe FormLayout recevant les props du nœud Form (l'ère les
// passait au <Form> antd — même sémantique, FormLayout est le shell headless).
import {
  defineComponent,
  computed,
  onBeforeUnmount,
  shallowRef,
  shallowReactive,
  nextTick,
  provide,
  inject,
  watch,
  ref,
  h,
  type InjectionKey,
  type Ref,
  type Component,
  type PropType,
} from 'vue'
import type { SimulationClients } from '@formivue-design/rule-debugger'
import { HttpTransportKey, type HttpTransport } from '@formivue-design/vue-ui'
import {
  SuggestionSourcesKey,
  previewSuggestions,
} from '../service/suggestions'
import { ConnectorSecretsKey } from '../service/connector-secrets'
import { missingBindings } from '../service/compatibility'
import { registerPreviewHost } from '../service/host-actions'
import { createActionRegistry, type ActionLibrary } from '@formivue/actions'
import {
  setReactionContext,
  registerReactionActions,
} from '@formivue/json-schema'
import { PreviewLanguagePicker } from './PreviewLanguagePicker'
import {
  exampleLocale,
  exampleLanguage,
  message,
  messageFor,
  type Message,
} from '../../../shared/language'
import {
  PreviewToolsKey,
  PreviewConnectorsKey,
  type PreviewConnectors,
} from '../service/preview-tools'
import type { WorkflowDisplay } from '@formivue-design/shadcn-advanced-runtime'
import { createForm, type Form, type Field } from '@formivue/core'
import {
  createRuleEngine,
  registerRuleActions,
  type RuleDocument,
  type RuleTrace,
} from '@formivue/rules'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { TreeNode } from '@formivue-design/core'
import {
  filterDocumentCanvas,
  transformToSchema,
  createFormDocument,
  splitFormSchema,
  type CompileFormDocumentOptions,
  type IFormivueSchema,
} from '@formivue-design/formivue-transformer'
import type { DraftFormPreview } from '@formivue-design/data-model/ui'
// ATTENTION piège du port : le barrel de @formivue-design/formivue-vue exporte le
// MATÉRIAU DESIGNER FormLayout (= withContainer → DroppableWidget du chrome) ;
// la binding réelle vit dans la carte Materials (FormLayout vue-ui pur).
import {
  conflictMessage,
  documentError,
  validationMessage,
} from '../document-messages'
import {
  Materials,
  getArrayFooters,
  FormActionProvider,
} from '@formivue-design/formivue-vue'

const actionMessages = {
  'form.validate': [
    'Form checked.',
    'Formulaire vérifié.',
    'Formulario comprobado.',
  ],
  'form.submit': [
    'Simulated submission. No data was sent.',
    'Envoi simulé. Aucune donnée transmise.',
    'Envío simulado. No se enviaron datos.',
  ],
  'form.reset': [
    'Initial values restored.',
    'Valeurs initiales rétablies.',
    'Valores iniciales restaurados.',
  ],
  ruleMatch: [
    'Condition met. No changes applied.',
    'Condition remplie. Aucune modification appliquée.',
    'Se cumple la condición. No se aplicaron cambios.',
  ],
  ruleMiss: [
    'Condition not met. No changes applied.',
    'Condition non remplie. Aucune modification appliquée.',
    'No se cumple la condición. No se aplicaron cambios.',
  ],
  ruleEmpty: [
    'No rows to evaluate.',
    'Aucune ligne à évaluer.',
    'No hay filas para evaluar.',
  ],
  'rules.apply': ['Rule applied.', 'Règle appliquée.', 'Regla aplicada.'],
  'reaction.run': [
    'Reaction executed.',
    'Réaction exécutée.',
    'Reacción ejecutada.',
  ],
  done: ['Action completed.', 'Action terminée.', 'Acción completada.'],
} satisfies Record<string, Message>

// This revision belongs to the host. A project can never grant itself permission.
export const ImportedActionsKey: InjectionKey<Ref<number>> =
  Symbol('ImportedActions')
function hasActionButton(schema: unknown): boolean {
  if (!schema || typeof schema !== 'object') return false
  if (Array.isArray(schema)) return schema.some(hasActionButton)
  const node = schema as Record<string, unknown>
  return (
    ['Button', 'Submit', 'Reset'].includes(String(node['x-component'])) ||
    !!node['x-actions'] ||
    Object.values(node.properties ?? {}).some(hasActionButton) ||
    hasActionButton(node.items)
  )
}
export const PreviewWidget = observer(
  defineComponent({
    name: 'PreviewWidget',
    props: {
      tree: { type: Object as PropType<TreeNode>, required: true },
      materials: Object as PropType<Record<string, Component>>,
      frame: Object as PropType<Component>,
      document: Object as PropType<ReturnType<typeof createFormDocument>>,
      draft: Object as PropType<DraftFormPreview>,
      trusted: Boolean,
      studioPreview: Boolean,
      canvasOptions: Object as PropType<CompileFormDocumentOptions>,
      rules: Object as PropType<RuleDocument>,
      simulation: Object as PropType<{
        input?: Record<string, unknown>
        record: (trace: RuleTrace) => void
        ready: (form: Form) => {
          clients?: SimulationClients
          clientsKey?: import('vue').InjectionKey<SimulationClients>
          http: HttpTransport
          scope: Record<string, unknown>
          dispose: () => void
        }
        fail: (error: unknown) => void
      }>,
      trace: Function as PropType<(trace: RuleTrace) => void>,
    },
    emits: ['localeChange'],
    setup(props, { slots, emit }) {
      // sémantique useMemo(() => createForm(), []) d'ère : un form par
      // instance (l'app est remontée à chaque bascule PREVIEW par le ViewPanel)
      const imports = inject(ImportedActionsKey, undefined)
      const allowed = ref(false)
      if (imports)
        watch(
          imports,
          () => {
            allowed.value = false
          },
          { flush: 'sync' },
        )
      const tools = inject(PreviewToolsKey, undefined)
      const form = createForm({ values: props.simulation?.input })
      let requests: ReturnType<typeof props.simulation.ready>
      try {
        requests = props.simulation?.ready(form)
      } catch (error) {
        props.simulation?.fail(error)
        return () => h('p', { role: 'alert' }, String(error))
      }
      if (requests) {
        provide(HttpTransportKey, requests.http)
        if (requests.clients && requests.clientsKey)
          provide(requests.clientsKey, requests.clients)
        onBeforeUnmount(requests.dispose)
      }
      const previewScope = requests?.scope ?? {
        $trackRequest: <T>(promise: Promise<T>) => promise,
      }
      const workflow = shallowRef<WorkflowDisplay>()
      const ruleError = ref('')
      // Before a project is applied, preview the current canvas (including unsaved edits).
      // An applied document already owns its session and takes precedence.
      let localized: ReturnType<typeof createFormDocument> | undefined
      if (
        props.canvasOptions &&
        !props.document &&
        !props.draft &&
        props.tree.props?.i18n
      ) {
        const options = { ...props.canvasOptions, locale: undefined }
        try {
          localized = shallowReactive(
            createFormDocument(
              splitFormSchema(canvas(), undefined, options),
              options,
            ),
          )
          onBeforeUnmount(() => localized.dispose())
        } catch (error) {
          return () => h('p', { role: 'alert' }, documentError(error))
        }
      }
      const activeDocument = () =>
        props.document ? shallowReactive(props.document) : localized
      // A replacement may declare different languages. Keep a previous choice
      // only if the new document explicitly supports it.
      watch(
        activeDocument,
        (session) => {
          const preferred = props.canvasOptions?.locale
          if (
            session &&
            preferred &&
            session.availableLocales.includes(preferred) &&
            session.locale !== preferred
          )
            session.setLocale(preferred)
        },
        { immediate: true },
      )
      const current = () => activeDocument()?.form ?? props.draft?.form ?? form
      const hostMessage = ref('')
      const actionStatus = ref<keyof typeof actionMessages>()
      const layout = shallowRef<{ $el: HTMLElement }>()
      function readyForAction() {
        const active = activeDocument()
        return (
          !ruleError.value &&
          !active?.conflicts?.length &&
          !active?.issues?.some((issue) => issue.severity !== 'warning')
        )
      }
      const actionOptions = {
        focus(field: Field) {
          if (typeof field.actions.focus === 'function')
            return field.invoke('focus')
          const root = layout.value?.$el
          if (!root?.querySelectorAll) return false
          const id = field.address.toString()
          const target = Array.from(
            root.querySelectorAll<HTMLElement>('[id]'),
          ).find((el) => el.id === id)
          if (!target) return false
          target.focus()
          return target.ownerDocument.activeElement === target
        },
        onSubmit: () => {
          if (!readyForAction()) throw new Error('Invalid preview')
          // Preview delivery is deliberately local.
        },
      }
      const publication = shallowRef({})
      watch(
        current,
        (_, previous) => {
          allowed.value = false
          hostMessage.value = ''
          actionStatus.value = undefined
          workflow.value = undefined
          workflowActions.value = undefined
          publication.value = {}
          setReactionContext(previous)
        },
        { flush: 'sync' },
      )
      watch(
        [current, publication, exampleLocale],
        ([target, values, locale]) =>
          setReactionContext(target, { ...values, '$context.locale': locale }),
        { immediate: true, flush: 'sync' },
      )
      onBeforeUnmount(() => setReactionContext(current()))
      const sources = inject(SuggestionSourcesKey, undefined)
      const createConnectors = inject(PreviewConnectorsKey, undefined)
      const connectors = shallowRef<PreviewConnectors>()
      const activeRules = shallowRef<ReturnType<typeof createRuleEngine>>()
      const workflowActions = shallowRef<WorkflowActionBinding>()
      const actionRegistry = computed(() => {
        const registry =
          connectors.value?.registry.fork() ?? createActionRegistry()
        registerPreviewHost(
          registry,
          () =>
            activeDocument()?.locale ??
            props.draft?.compiled?.locale ??
            exampleLocale.value,
          (text) => {
            hostMessage.value = text
          },
          readyForAction,
        )
        workflowActions.value?.(registry)
        registerReactionActions(registry, current(), readyForAction)
        if (activeRules.value)
          registerRuleActions(registry, activeRules.value, readyForAction)
        return registry
      })
      const readVariable = (key: string) =>
        key === '$context.locale'
          ? exampleLocale.value
          : (publication.value as Record<string, unknown>)[key]
      if (createConnectors && sources)
        watch(
          [current, sources, () => JSON.stringify(sources())],
          ([form, doc], _, cleanup) => {
            const active = doc?.connectors.length
              ? createConnectors(form, doc, requests?.http, readVariable)
              : undefined
            connectors.value = active
            cleanup(() => active?.session.dispose())
          },
          { immediate: true, flush: 'sync' },
        )
      const suggestions = sources
        ? previewSuggestions(
            sources,
            current,
            requests?.http?.fetch,
            inject(ConnectorSecretsKey, undefined)?.resolve,
          )
        : undefined
      const compiledSchema = () =>
        activeDocument()?.schema ?? props.draft?.compiled?.schema
      function canvas() {
        return transformToSchema(
          props.trusted
            ? props.tree
            : filterDocumentCanvas(props.tree.serialize()),
        )
      }
      watch(
        [
          current,
          () => props.rules,
          compiledSchema,
          () => props.tree,
          () => props.trace,
        ],
        ([target, rules], _, cleanup) => {
          ruleError.value = ''
          if (!rules?.rules.length) return
          const report = (error: unknown) => {
            ruleError.value = String(error)
            props.simulation?.fail(error)
          }
          try {
            const engine = createRuleEngine({
              form: target,
              footers: getArrayFooters(compiledSchema() ?? canvas().schema),
              rules,
              restoreStateOnStop: true,
              onError: report,
              onTrace:
                props.trace &&
                ((trace) => {
                  props.simulation?.record(trace)
                  props.trace(trace)
                }),
            })
            activeRules.value = engine
            cleanup(() => {
              activeRules.value = undefined
              engine.stop()
            })
            engine.start()
          } catch (error) {
            report(error)
          }
        },
        { immediate: true },
      )
      let cachedLibrary: ActionLibrary | undefined,
        libraryKey: string | undefined
      const components = { ...Materials, ...props.materials }
      const { SchemaField } = createSchemaField({ components })
      return () => {
        if (ruleError.value) return h('p', { role: 'alert' }, ruleError.value)
        const active = activeDocument()
        const conflicts = active?.conflicts ?? []
        const issues = active?.issues ?? []
        const draft = props.draft
        const language = active ?? draft?.compiled
        const code = language?.locale?.split('-')[0]
        const actionLanguage =
          code === 'fr' || code === 'en' || code === 'es'
            ? code
            : exampleLanguage.value
        let compiled: IFormivueSchema | undefined = active
          ? { form: active.formProps, schema: active.schema }
          : draft?.compiled
        try {
          compiled ??= canvas()
        } catch (error) {
          props.simulation?.fail(error)
          return h(
            'p',
            { role: 'alert', class: 'p-2 text-sm text-destructive' },
            documentError(error),
          )
        }
        const { form = {}, schema } = compiled
        const { 'x-action-library': library, ...formProps } = form
        const key = JSON.stringify(library)
        if (key !== libraryKey) {
          cachedLibrary = library
          libraryKey = key
        }
        const missing = missingBindings(schema, components)
        if (missing.length)
          return h(
            'p',
            { role: 'alert', class: 'p-2 text-sm text-destructive' },
            message([
              'Preview requires these components',
              'L’aperçu nécessite les composants suivants',
              'La vista previa requiere estos componentes',
            ]) +
              ' — ' +
              missing.join(', '),
          )
        const currentForm = current()
        const imported = !!imports?.value
        const renderForm = () =>
          h(
            FormProvider as any,
            {
              form: currentForm,
              key: currentForm.id,
              retain: !!active || !!draft,
            },
            {
              default: () =>
                h(
                  Materials.FormLayout as any,
                  {
                    ...formProps,
                    ref: layout,
                    lang: language?.locale,
                    'data-studio-preview': props.studioPreview ? '' : undefined,
                  },
                  {
                    default: () => [
                      imported &&
                        hasActionButton(schema) &&
                        h(
                          'div',
                          {
                            'data-action-access': '',
                            class:
                              'mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/50 p-3 text-sm',
                          },
                          [
                            h(
                              'span',
                              { 'aria-live': 'polite' },
                              allowed.value
                                ? message([
                                    'Imported button actions enabled for this preview.',
                                    'Actions des boutons importés autorisées dans cet aperçu.',
                                    'Acciones de botones importados habilitadas en esta vista.',
                                  ])
                                : message([
                                    'Imported button actions are disabled. Review them before enabling.',
                                    'Les actions des boutons importés sont désactivées. Vérifiez-les avant de les autoriser.',
                                    'Las acciones de los botones importados están desactivadas. Revísalas antes de habilitarlas.',
                                  ]),
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                class:
                                  'rounded-lg border bg-background px-3 py-2 font-semibold focus-visible:outline-2',
                                onClick: () => {
                                  if (allowed.value) allowed.value = false
                                  else if (
                                    window.confirm(
                                      message([
                                        'Allow these buttons to modify data, call services and run workflows in this preview?',
                                        'Autoriser ces boutons à modifier les données, appeler des services et exécuter des circuits dans cet aperçu ?',
                                        '¿Permitir que estos botones modifiquen datos, llamen servicios y ejecuten flujos en esta vista?',
                                      ]),
                                    )
                                  )
                                    allowed.value = true
                                },
                              },
                              allowed.value
                                ? message([
                                    'Disable actions',
                                    'Désactiver les actions',
                                    'Desactivar acciones',
                                  ])
                                : message([
                                    'Enable actions',
                                    'Autoriser les actions',
                                    'Habilitar acciones',
                                  ]),
                            ),
                          ],
                        ),
                      props.studioPreview &&
                        language?.availableLocales.length > 1 &&
                        h(PreviewLanguagePicker, {
                          locale: language.locale,
                          locales: language.availableLocales,
                          onSelect: (locale: string) => {
                            active?.setLocale(locale)
                            emit('localeChange', locale)
                          },
                        }),
                      ...(conflicts.length
                        ? [
                            h(
                              'p',
                              {
                                role: 'alert',
                                class: 'text-sm text-destructive',
                              },
                              conflictMessage(conflicts),
                            ),
                          ]
                        : []),
                      ...(issues.length
                        ? [
                            h(
                              'ul',
                              {
                                role: 'alert',
                                class: 'text-sm text-destructive',
                              },
                              issues.map(({ path, message }) =>
                                h(
                                  'li',
                                  `${path || '/'}: ${validationMessage(message)}`,
                                ),
                              ),
                            ),
                          ]
                        : []),
                      tools?.(
                        currentForm,
                        requests?.http,
                        connectors.value?.session,
                      ),
                      h(
                        FormActionProvider,
                        {
                          locale: language?.locale ?? exampleLocale.value,
                          restricted: imported && !allowed.value,
                          options: actionOptions,
                          registry: actionRegistry.value,
                          library: cachedLibrary,
                          read: (ref) =>
                            ref.scope === 'field'
                              ? currentForm.getValuesIn(ref.path)
                              : ref.scope === 'context' || ref.scope === 'steps'
                                ? readVariable('$' + ref.scope + '.' + ref.path)
                                : undefined,
                          onStart: () => {
                            actionStatus.value = undefined
                            hostMessage.value = ''
                          },
                          onResult: (result, _kind, command) => {
                            if (
                              currentForm !== current() ||
                              result.status !== 'success'
                            )
                              return
                            if (command === 'rules.evaluate') {
                              const outcome = Object.values(result.results)[0]
                              const data =
                                outcome?.status === 'success' && outcome.data
                              actionStatus.value =
                                data &&
                                typeof data === 'object' &&
                                'matched' in data
                                  ? data.evaluated === 0
                                    ? 'ruleEmpty'
                                    : data.matched
                                      ? 'ruleMatch'
                                      : 'ruleMiss'
                                  : 'done'
                            } else
                              actionStatus.value =
                                command === 'reaction.run' ||
                                command === 'rules.apply' ||
                                command === 'form.validate' ||
                                command === 'form.submit' ||
                                command === 'form.reset'
                                  ? command
                                  : command &&
                                      command !== 'ui.notify' &&
                                      command !== 'host.emit' &&
                                      command !== 'ui.confirm'
                                    ? 'done'
                                    : undefined
                          },
                        },
                        () =>
                          h(SchemaField as any, {
                            key: 'fields',
                            schema,
                            scope:
                              active?.scope ??
                              draft?.scope ??
                              (props.trusted ? previewScope : undefined),
                          }),
                      ),
                      hostMessage.value &&
                        h(
                          'p',
                          {
                            role: 'status',
                            'data-host-message': '',
                            class:
                              'mt-3 rounded-lg bg-primary/10 px-3 py-2 text-sm text-foreground break-words',
                          },
                          hostMessage.value,
                        ),
                      actionStatus.value &&
                        h(
                          'p',
                          {
                            role: 'status',
                            'data-action-status': actionStatus.value,
                            class: 'mt-3 rounded-lg bg-muted px-3 py-2 text-sm',
                          },
                          messageFor(
                            actionLanguage,
                            actionMessages[actionStatus.value],
                          ),
                        ),
                    ],
                  },
                ),
            },
          )
        const renderPreview = !slots.footer
          ? renderForm
          : () => [
              renderForm(),
              slots.footer?.({
                key: currentForm.id,
                onActions: (bind?: WorkflowActionBinding) => {
                  if (current() === currentForm) workflowActions.value = bind
                },
                form: currentForm,
                publish: (values: object) => {
                  if (current() === currentForm) publication.value = values
                },
                onSnapshot: (snapshot: WorkflowDisplay) => {
                  if (current() === currentForm) workflow.value = snapshot
                },
                footers: getArrayFooters(schema),
                restoreValues: (values: Record<string, unknown>) => {
                  if (current() !== currentForm)
                    throw new Error('Preview changed')
                  currentForm.clearErrors()
                  currentForm.setValues(values, 'overwrite')
                },
                readValues: async () => {
                  await nextTick()
                  const snapshot = JSON.stringify(currentForm.values)
                  await currentForm.validate()
                  if (
                    current() !== currentForm ||
                    ruleError.value ||
                    active?.conflicts?.length ||
                    active?.issues?.some(
                      (issue) => issue.severity !== 'warning',
                    ) ||
                    snapshot !== JSON.stringify(currentForm.values)
                  )
                    throw new Error('Invalid or changed preview')
                  return JSON.parse(snapshot)
                },
              }),
            ]
        return props.frame
          ? h(
              props.frame,
              {
                workflow: slots.footer ? workflow.value : undefined,
                suggestions,
              },
              { default: renderPreview },
            )
          : renderPreview()
      }
    },
  }) as any,
) as any
