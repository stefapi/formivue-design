// Phase 7 (7.1) — port de formivue/antd/playground/widgets/PreviewWidget :
// rendu réel du schéma (vue PREVIEW). L'ère montait @formivue/antd (Form +
// createSchemaField) ; la pile headless (V1) rend les bindings réelles de la
// carte `Materials` (@formivue-design/formivue-vue, phase 4) sous FormProvider du
// fork, l'enveloppe FormLayout recevant les props du nœud Form (l'ère les
// passait au <Form> antd — même sémantique, FormLayout est le shell headless).
import {
  defineComponent,
  onBeforeUnmount,
  shallowRef,
  shallowReactive,
  nextTick,
  provide,
  inject,
  watch,
  ref,
  h,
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
import { setReactionContext } from '@formivue/json-schema'
import { PreviewLanguagePicker } from './PreviewLanguagePicker'
import { exampleLocale, message } from '../../../shared/language'
import { PreviewToolsKey } from '../service/preview-tools'
import type { WorkflowDisplay } from '@formivue-design/shadcn-advanced-runtime'
import { createForm, type Form } from '@formivue/core'
import {
  createRuleEngine,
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
import { Materials, getArrayFooters } from '@formivue-design/formivue-vue'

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
      const publication = shallowRef({})
      watch(
        current,
        (_, previous) => {
          workflow.value = undefined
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
            cleanup(engine.stop)
            engine.start()
          } catch (error) {
            report(error)
          }
        },
        { immediate: true },
      )
      const components = { ...Materials, ...props.materials }
      const { SchemaField } = createSchemaField({ components })
      return () => {
        if (ruleError.value) return h('p', { role: 'alert' }, ruleError.value)
        const active = activeDocument()
        const conflicts = active?.conflicts ?? []
        const issues = active?.issues ?? []
        const draft = props.draft
        const language = active ?? draft?.compiled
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
        const { form: formProps, schema } = compiled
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
                    lang: language?.locale,
                    'data-studio-preview': props.studioPreview ? '' : undefined,
                  },
                  {
                    default: () => [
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
                      tools?.(currentForm, requests?.http),
                      h(SchemaField as any, {
                        key: 'fields',
                        schema,
                        scope:
                          active?.scope ??
                          draft?.scope ??
                          (props.trusted ? previewScope : undefined),
                      }),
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
