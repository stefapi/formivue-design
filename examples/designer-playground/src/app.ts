import { ImportedActionsKey } from './widgets/PreviewWidget'
// Phase 7 (7.1/7.3) — playground Vue du designer (critère M1, scénario 0.5) :
// port de formivue/antd/playground/main.tsx sur la pile Vue 3.5 headless (V1).
// `ReactDOM.render` → `createApp(...).mount()` ; les matériaux sont ceux de
// @formivue-design/formivue-vue (phase 4 ; les matériaux backlog V3
// TreeSelect/Cascader/Rate/Transfer/Upload + plages date/heure sont rétablis,
// palette alignée sur le playground antd d'ère) ;
// le panneau de propriétés consomme SettingsForm (phase 5) + les setters de
// la phase 6 résolus PAR NOM via la prop `components` (registre extensible) ;
// styles : entrée Tailwind fournie par main.ts (V6) — l'app elle-même est testable
// sans CSS.
import './studio.css'
import { GlobalActionsWidget } from './widgets/GlobalActionsWidget'
import { useStudioPreview } from './widgets/PreviewSource'
import { ProjectFiles, type FileKey } from './widgets/ProjectFiles'
import './form-surface.css'
import './properties.css'
import './translations.css'
import './options.css'
import './validator.css'
import './appearance.css'
import './reactions.css'
import './palette.css'
import './data-model.css'
import { SettingsTools } from './widgets/SettingsTools'
import type { SimulationHttpAdapter } from '@formivue-design/rule-debugger'
import {
  computed,
  defineComponent,
  h,
  nextTick,
  shallowRef,
  watch,
  onMounted,
  provide,
  onUnmounted,
  ref,
  type PropType,
} from 'vue'
import {
  Designer,
  SelectionToolsKey,
  DesignerToolsWidget,
  ViewToolsWidget,
  Workspace,
  OutlineTreeWidget,
  NodeTitleWidget,
  HistoryWidget,
  StudioPanel,
  CompositePanel,
  WorkspacePanel,
  ToolbarPanel,
  ViewportPanel,
  ViewPanel,
  SettingsPanel,
  ComponentTreeWidget,
  TextWidget,
} from '@formivue-design/vue'
import {
  createProjectRules,
  validateRuleBindings,
} from './service/project-rules'
import {
  validateRuleScenarios,
  type RuleScenario,
} from '@formivue/rules-inspector'
import {
  validateWorkflowDocument,
  type WorkflowCondition,
  type WorkflowDocument,
} from '@formivue/workflow/document'
import {
  createConnectorSecrets,
  validateConnectorDocument,
  type ConnectorDocument,
} from '@formivue/connectors'
import { ConnectorSecretsKey } from './service/connector-secrets'
import tools from './business-tools'
import type { Form as PreviewForm } from '@formivue/core'
import type { FooterDefinition, RuleDocument } from '@formivue/rules'
import { SuggestionSourcesKey, sourcesFor } from './service/suggestions'
import { PreviewToolsKey, PreviewConnectorsKey } from './service/preview-tools'
import { validateRuleDocument } from '@formivue/rules'
import { useObserver } from '@formivue/reactive-vue'

import {
  SettingsForm,
  translationReactionWrites,
  useCodeEditor,
  type SettingsProfile,
} from '@formivue-design/vue-settings-form'
import {
  createDesigner,
  GlobalRegistry,
  Shortcut,
  KeyCode,
  type IResource,
  TreeNode,
  type ITreeNode,
} from '@formivue-design/core'
import {
  DataSourceSetter,
  ReactionsSetter,
  ReactionEditorKey,
  ValidatorSetter,
} from '@formivue-design/formivue-setters'
import {
  Form,
  Materials,
  Field,
  Input,
  Select,
  Radio,
  Checkbox,
  Slider,
  NumberPicker,
  Password,
  DatePicker,
  TimePicker,
  Switch,
  Rate,
  TreeSelect,
  Cascader,
  Transfer,
  Upload,
  Text,
  Button,
  Submit,
  Reset,
  Card,
  ArrayCards,
  ObjectContainer,
  ArrayTable,
  Space,
  FormTab,
  FormCollapse,
  FormLayout,
  FormGrid,
} from '@formivue-design/formivue-vue'
import {
  LogoWidget,
  ActionsWidget,
  PreviewWidget,
  SchemaEditorWidget,
  MarkupSchemaWidget,
  type MarkupDraft,
} from './widgets'
import {
  loadInitialSchema,
  localProjectPersistence,
  saveCanvasSnapshot,
  saveSchema,
} from './service'
import {
  useDocumentProject,
  type DocumentProjectArchive,
} from '@formivue-design/data-model'
import {
  DataModelWidget,
  TranslationManager,
  DocumentEditorWidget,
} from '@formivue-design/data-model/ui'
import { WorkspaceActions } from './widgets/WorkspaceActions'
import { CanvasWelcome, EmptyPreview } from './widgets/CanvasWelcome'
import { previewHostCatalog } from './service/host-actions'
import { exampleLocale, message } from '../../shared/language'
import { documentError } from './document-messages'
import {
  businessProfile,
  installBusinessDemo,
  restoreDemoDestinations,
} from './service/business-demo'
import { projectTemplates } from '@formivue-design/templates'
import {
  transformToTreeNode,
  type TranslationRecord,
} from '@formivue-design/formivue-transformer'
import { BusinessDemoGuide } from './widgets/BusinessDemoGuide'
import { createVariantsDemo } from './service/variants-demo'
import type { WorkflowDisplay } from '@formivue-design/shadcn-advanced-runtime'
import { hasMaterial } from './service/compatibility'
import {
  hasBusinessTools,
  type Bundle,
  type ProfileWorkspace,
} from './profiles'
import type { ChartProfile } from './chart-features'
import type { createAdvancedPlayground } from './extensions'

export type AdvancedPlayground = ReturnType<typeof createAdvancedPlayground>
import { PaletteWidget, type PaletteGroup } from './widgets/PaletteWidget'
import { useInertBackground } from './inert'

// sémantique modale applicative (note 6.7 du suivi : reka masque le fond
// des dialogs par aria-hidden sans inert — le playground rend le fond inert)
useInertBackground()

GlobalRegistry.registerDesignerLocales({
  'en-US': {
    advancedPanes: {
      workspace: 'Workspace',
      palette: 'Components',
      dataModel: 'Data model',
      settings: 'Properties',
      label: 'Designer panels',
    },
    sources: {
      Inputs: 'Inputs',
      Layouts: 'Layouts',
      Arrays: 'Arrays',
      Actions: 'Actions',
      Displays: 'Displays',
      AdvancedInputs: 'Advanced inputs',
      AdvancedLayouts: 'Advanced layouts',
      AdvancedActions: 'Action groups',
      AdvancedSelection: 'Selection',
      AdvancedDisplays: 'Data',
      AdvancedIndicators: 'Indicators',
      AdvancedJourneys: 'Journeys',
      CartesianCharts: 'Cartesian charts',
      ProportionCharts: 'Proportions and hierarchies',
      FlowCharts: 'Flows and networks',
      GeographicCharts: 'Geographic charts',
    },
  },
  'fr-FR': {
    advancedPanes: {
      workspace: 'Espace de travail',
      palette: 'Composants',
      dataModel: 'Modèle de données',
      settings: 'Propriétés',
      label: 'Panneaux du designer',
    },
    sources: {
      Inputs: 'Entrées',
      Layouts: 'Disposition',
      Arrays: 'Listes',
      Actions: 'Actions',
      Displays: 'Affichage',
      AdvancedInputs: 'Saisie',
      AdvancedLayouts: 'Mise en page',
      AdvancedActions: 'Groupes d’actions',
      AdvancedSelection: 'Sélection',
      AdvancedDisplays: 'Données',
      AdvancedIndicators: 'Indicateurs',
      AdvancedJourneys: 'Parcours',
      CartesianCharts: 'Graphiques cartésiens',
      ProportionCharts: 'Proportions et hiérarchies',
      FlowCharts: 'Flux et réseaux',
      GeographicCharts: 'Cartes géographiques',
    },
  },
  'es-ES': {
    advancedPanes: {
      workspace: 'Área de trabajo',
      palette: 'Componentes',
      dataModel: 'Modelo de datos',
      settings: 'Propiedades',
      label: 'Paneles del diseñador',
    },
    sources: {
      Inputs: 'Entradas',
      Layouts: 'Disposición',
      Arrays: 'Listas',
      Actions: 'Acciones',
      Displays: 'Presentación',
      AdvancedInputs: 'Campos avanzados',
      AdvancedLayouts: 'Contenedores avanzados',
      AdvancedActions: 'Grupos de acciones',
      AdvancedSelection: 'Selección',
      AdvancedDisplays: 'Datos',
      AdvancedIndicators: 'Indicadores',
      AdvancedJourneys: 'Recorridos',
      CartesianCharts: 'Gráficos cartesianos',
      ProportionCharts: 'Proporciones y jerarquías',
      FlowCharts: 'Flujos y redes',
      GeographicCharts: 'Mapas geográficos',
    },
  },
})

// matériaux du canvas FORMIVUEDESIGN (les sources passent les instances, le
// ResourceWidget lit leur .Resource — même contrat d'ère)
const components = {
  Form,
  Field,
  Input,
  Select,
  Radio,
  Checkbox,
  Slider,
  NumberPicker,
  Password,
  DatePicker,
  TimePicker,
  Switch,
  Rate,
  TreeSelect,
  Cascader,
  Transfer,
  Upload,
  Text,
  Button,
  Submit,
  Reset,
  Card,
  ArrayCards,
  ArrayTable,
  Space,
  FormTab,
  FormCollapse,
  FormGrid,
  FormLayout,
  ObjectContainer,
} as any

export const App = defineComponent({
  name: 'FormivueDesignPlayground',
  props: {
    bundle: String as PropType<Bundle>,
    workspace: Object as PropType<ProfileWorkspace>,
    unavailable: Boolean,
    chartsAvailable: Boolean,
    chartProfile: { type: String as PropType<ChartProfile>, default: 'all' },
    profile: String as PropType<SettingsProfile>,
    httpAdapters: Array as PropType<readonly SimulationHttpAdapter[]>,
    advanced: Object as PropType<AdvancedPlayground>,
  },
  setup(props) {
    useObserver()
    const loader = useCodeEditor()?.loader
    const loadMonaco = loader ? () => loader.init() : undefined
    const businessTools = tools && hasBusinessTools(props.bundle)
    if (businessTools) provide(ReactionEditorKey, tools.DesignerReactionEditor)
    const registry = { ...components, ...props.advanced?.components }
    const materials = { ...Materials, ...props.advanced?.materials }
    const quickActions = ref<{ openInsert: () => void }>()
    const expanded = ref(false)
    const selectedFile = ref<FileKey>('ui')
    const menuOpen = ref(false)
    const menuButton = ref<HTMLButtonElement>()
    const dismissMenu = (event: Event) => {
      if (!menuOpen.value) return
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return
        event.preventDefault()
        menuButton.value?.focus()
      } else if (
        event.target instanceof Element &&
        event.target.closest('.studio-menu, .studio-preferences, .studio-modes')
      )
        return
      menuOpen.value = false
    }
    onMounted(() => {
      document.addEventListener('pointerdown', dismissMenu)
      document.addEventListener('focusin', dismissMenu)
      document.addEventListener('keydown', dismissMenu, true)
    })
    onUnmounted(() => {
      document.removeEventListener('pointerdown', dismissMenu)
      document.removeEventListener('focusin', dismissMenu)
      document.removeEventListener('keydown', dismissMenu, true)
    })
    const trusted = ref(false)
    const importedActions = ref(0)
    provide(ImportedActionsKey, importedActions)
    const rulesSession = ref(0)
    const restoreError = ref('')
    const canvasLoadFailed = ref(false)
    const documentOptions = {
      contracts: props.advanced?.documentContracts,
      get trusted() {
        return trusted.value
      },
      hasComponent: (name: string) => hasMaterial(materials, name),
    }
    const previewLocale = ref<string>()
    const previewOptions = {
      ...documentOptions,
      get trusted() {
        return trusted.value
      },
      get locale() {
        return previewLocale.value
      },
    }
    const preview = useStudioPreview(documentOptions)
    function selectLocale(locale: string) {
      previewLocale.value = locale
    }
    const advanced = !!props.advanced
    const charts = !!props.advanced?.charts
    const workspace = props.workspace ?? {
      advanced,
      charts,
      chartProfile: props.chartProfile,
    }
    const url = new URL(window.location.href)
    const template = projectTemplates(message).find(
      (item) => item.id === url.searchParams.get('demo'),
    )
    const approval = url.searchParams.get('demo') === 'approval'
    const structures = approval || url.searchParams.get('demo') === 'structures'
    const demo = structures || url.searchParams.get('demo') === 'variants'
    const legacyBusiness = ['1', '2'].find(
      (version) => url.searchParams.get('legacy') === version,
    )
    const business = url.searchParams.get('demo') === 'business'
    const translations =
      business && !template && url.searchParams.get('translations') === '1'
    const workshop = new URL(url)
    workshop.searchParams.set('translations', '1')
    workshop.searchParams.delete('legacy')
    const translationManager = ref<{
      openReport(language: string, state: string, id: string): void
    }>()
    const reactionsDemo =
      business &&
      !!businessTools &&
      !legacyBusiness &&
      url.searchParams.get('legacy') !== '3'
    const actionsDemo =
      reactionsDemo &&
      !['4', '5'].includes(url.searchParams.get('legacy') ?? '')
    const legacy = url.searchParams.get('legacy')
    const travelVariants =
      actionsDemo && !translations && legacy !== '6'
        ? legacy === '7'
          ? 'data'
          : 'layouts'
        : undefined
    const actionProfile =
      travelVariants === 'layouts'
        ? businessProfile
        : travelVariants === 'data'
          ? 'business-demo-v7'
          : 'business-demo-v6'
    // The former advanced mode included charts. Keep its saved projects in
    // the complete mode and isolate the new controls-only workspace.
    const profile = [
      workspace.advanced && !workspace.charts ? 'controls' : '',
      workspace.charts && workspace.chartProfile !== 'all'
        ? workspace.chartProfile
        : '',
      template
        ? 'template-' + template.id
        : business
          ? legacyBusiness === '1'
            ? 'business-demo'
            : legacyBusiness === '2' || !businessTools
              ? 'business-demo-v2'
              : reactionsDemo
                ? url.searchParams.get('legacy') === '4'
                  ? 'business-demo-v4'
                  : actionsDemo
                    ? actionProfile
                    : 'business-demo-v5'
                : 'business-demo-v3'
          : demo
            ? structures
              ? (approval ? 'approval-demo-' : 'structures-demo-') +
                (props.bundle ?? 'default')
              : 'variants-demo'
            : '',
      translations ? 'translations' : '',
    ]
      .filter(Boolean)
      .join('-')
    url.searchParams.set('demo', 'variants')
    const model = useDocumentProject({
      extensionValidators: {
        connectors: validateConnectorDocument,
        workflow: validateWorkflowDocument,
        rules: validateRuleDocument,
        ruleScenarios: validateRuleScenarios,
        ruleBindings: validateRuleBindings,
      },
      documentOptions,
      applyPreview: preview.apply,
      translationReactionWrites,
      explicitPreviewOnly: true,
      preserveVariantDataDrafts: !!travelVariants,
      persistence: localProjectPersistence(
        [
          'formivue-document-project',
          workspace.advanced ? 'advanced' : '',
          profile,
        ]
          .filter(Boolean)
          .join('-'),
      ),
    })
    // Post-flush also sees the restored canvas after undo, redo or a history jump.
    watch(
      model.translationRevision,
      () => {
        try {
          saveSchema(engine, workspace.advanced, profile)
        } catch (error) {
          restoreError.value = documentError(error)
        }
      },
      { flush: 'post' },
    )
    const projectConnectors = () =>
      model.extensions.value?.connectors as ConnectorDocument | undefined
    const secrets = createConnectorSecrets()
    provide(ConnectorSecretsKey, secrets)
    onUnmounted(secrets.clear)
    provide(SuggestionSourcesKey, projectConnectors)
    if (businessTools)
      provide(
        tools.ReactionWorkflowKey,
        () => model.extensions.value?.workflow as WorkflowDocument | undefined,
      )
    const settingsScope = {
      $suggestionConnectors: (path: string) =>
        sourcesFor(projectConnectors(), path).map(({ id, name }) => ({
          value: id,
          label: name,
        })),
    }
    if (businessTools)
      provide(PreviewConnectorsKey, (form, document, http, readVariable) => {
        const registry = tools.createActionRegistry()
        const session = tools.createConnectorActions(form, {
          transport: http?.fetch ?? tools.playgroundTransport,
          resolve: secrets.resolve,
          readVariable,
        })
        session.register(registry, document)
        return { registry, session }
      })
    if (businessTools)
      provide(PreviewToolsKey, (form, http, shared) => {
        const document = projectConnectors()
        return document?.connectors.length
          ? h(tools.ConnectorActions, {
              shared,
              form,
              document,
              transport: http?.fetch,
            })
          : null
      })
    const rules = createProjectRules(model, preview.ui)
    if (businessTools)
      provide(tools.ReactionRulesKey, () => rules.previewRules.value)
    if (businessTools)
      provide(
        SelectionToolsKey,
        (node) =>
          node.componentName === 'Field' &&
          h(tools.FieldTools, {
            key: node.id,
            node,
            context: () => {
              const path = rules.fieldPath(node.id)
              return {
                path,
                previewPath: path && rules.previewPath.value(path),
                rules: rules.canvasRules.value,
                connectors: projectConnectors(),
                issues: preview.document.value?.issues,
              }
            },
          }),
      )
    onUnmounted(rules.disconnect)
    const workflowProfile = [
      workspace.advanced ? 'advanced' : 'standard',
      profile,
    ]
      .filter(Boolean)
      .join('-')
    const workflowStore =
      businessTools && tools.localWorkflowSimulations(workflowProfile)
    const previewWorkflow = computed(() => {
      const doc = model.extensions.value?.workflow as
        WorkflowDocument | undefined
      if (!doc || !preview.ui.value) return doc
      const projectPath = <T extends { when?: WorkflowCondition }>(item: T) =>
        item.when
          ? {
              ...item,
              when: {
                ...item.when,
                field: rules.previewPath.value(item.when.field),
              },
            }
          : item
      return doc.version === '2.0'
        ? { ...doc, transitions: doc.transitions.map(projectPath) }
        : { ...doc, steps: doc.steps.map(projectPath) }
    })
    const workflowActions = computed(() => ({
      context: { locale: exampleLocale.value },
      resolve: secrets.resolve,
      rules: model.extensions.value?.rules as RuleDocument | undefined,
      connectors: model.extensions.value?.connectors as
        ConnectorDocument | undefined,
    }))
    const workflowFooter = ({
      onActions,
      onSnapshot,
      publish,
      form,
      footers,
      key,
      readValues,
      restoreValues,
    }: {
      key: string
      onActions: (
        bind?: import('@formivue/workflow').WorkflowActionBinding,
      ) => void
      onSnapshot: (snapshot: WorkflowDisplay) => void
      publish: (values: ReturnType<typeof tools.projectPublication>) => void
      form: PreviewForm
      footers: FooterDefinition[]
      readValues: () => Promise<object>
      restoreValues: (values: Record<string, unknown>) => void
    }) =>
      previewWorkflow.value &&
      h('div', { class: 'fv-workflow', key }, [
        h(tools.WorkflowSimulation, {
          onActions,
          onSnapshot,
          onPublication: (
            data?: import('@formivue/workflow').WorkflowPublication,
          ) =>
            publish(
              data && previewWorkflow.value
                ? tools.projectPublication(
                    previewWorkflow.value,
                    projectConnectors(),
                    data,
                  )
                : {},
            ),
          document: previewWorkflow.value,
          locale: exampleLocale.value,
          store: workflowStore,
          execute: tools.workflowExecutor({
            ...workflowActions.value,
            rules: rules.previewRules.value,
            preview: form,
            footers,
            path: rules.previewPath.value,
          }),
          readValues,
          restoreValues,
        }),
      ])
    const panes = ['workspace', 'palette', 'dataModel', 'settings'] as const
    const activePane = ref<'workspace' | 'palette' | 'settings'>('workspace')
    const sidebarTab = ref('components')
    // useMemo(() => createDesigner(...), []) d'ère → création au setup
    const engine = createDesigner({
      shortcuts: [
        new Shortcut({
          codes: [
            [KeyCode.Meta, KeyCode.S],
            [KeyCode.Control, KeyCode.S],
          ],
          handler(ctx) {
            saveSchema(ctx.engine, workspace.advanced, profile)
          },
        }),
      ],
      rootComponentName: 'Form',
    })
    const markupFormat = ref<'vue' | 'tsx'>('vue')
    const markupDrafts = { vue: ref<MarkupDraft>(), tsx: ref<MarkupDraft>() }
    const businessJson = businessTools
      ? tools.createBusinessJson(model, rules, secrets, () =>
          engine.getCurrentTree(),
        )
      : undefined
    if (businessJson) onUnmounted(businessJson.clear)
    const definition = ref<string>()
    const focusModel = shallowRef<{
      property: string
      takeFocus: () => string | undefined
    }>()
    const focusSetting = shallowRef<{
      componentId: string
      setting: string
      itemPath?: string
      takeFocus: () => string | undefined
    }>()
    const settingsRevision = ref(0)
    const openDataModel = () => {
      focusModel.value = undefined
      definition.value = undefined
      activePane.value = 'workspace'
      engine.workbench.setWorkbenchType('DATAMODEL')
    }
    const languageBlocker = computed(() => {
      const blocker = model.translationBlocker.value
      if (!blocker) return
      if (blocker.kind === 'reconciliation')
        return {
          message: message([
            'The canvas and data model are being compared. Review the changes and apply or cancel reconciliation before editing languages.',
            'La comparaison du canevas et du modèle de données est en cours. Examinez les changements, puis appliquez ou annulez la réconciliation avant de modifier les langues.',
            'Se está comparando el lienzo con el modelo de datos. Revise los cambios y aplique o cancele la reconciliación antes de editar los idiomas.',
          ]),
          resolve: openDataModel,
        }
      const names = blocker.drafts
        .map(
          (name) =>
            name || message(['Base model', 'Modèle de base', 'Modelo base']),
        )
        .join(', ')
      return {
        message: message([
          'Pending data model edits in « ' +
            names +
            ' ». Review each draft and select “Apply to preview” before editing languages. Your edits are preserved.',
          'Des modifications du modèle de données sont en attente dans « ' +
            names +
            ' ». Vérifiez chaque brouillon puis cliquez sur « Appliquer à l’aperçu » avant de modifier les langues. Vos saisies sont conservées.',
          'Hay cambios pendientes en el modelo de datos de « ' +
            names +
            ' ». Revise cada borrador y pulse « Aplicar a la vista previa » antes de editar los idiomas. Se conservan los cambios.',
        ]),
        resolve: () => {
          const target = blocker.drafts[0]
          if (
            target !== model.selected.value &&
            (!target ||
              model.project.value?.variants.some((v) => v.name === target))
          )
            model.choose(target)
          openDataModel()
        },
      }
    })
    const openArchive = (archive: DocumentProjectArchive) => {
      importedActions.value++

      saveCanvasSnapshot(archive.canvas, workspace.advanced, profile)
      rules.disconnect()
      engine.setCurrentTree(archive.canvas)
      engine.workbench.currentWorkspace.operation.selection.clear()
      preview.canvas()
      previewLocale.value = undefined
      secrets.clear()
      businessJson?.clear()
      markupDrafts.vue.value = markupDrafts.tsx.value = undefined
      rulesSession.value++
      model.importArchive(archive, engine.getCurrentTree())
      rules.connect(engine.getCurrentTree())
      canvasLoadFailed.value = false
      restoreError.value = ''
    }
    const enableTrustedMode = () => {
      if (
        window.confirm(
          message([
            'Trusted documents can run JavaScript with access to this page. Enable this mode only for documents you trust. The setting lasts until you reload.',
            'Les documents approuvés peuvent exécuter du JavaScript avec accès à cette page. Activez ce mode uniquement pour des documents de confiance. Le réglage dure jusqu’au rechargement.',
            'Los documentos de confianza pueden ejecutar JavaScript con acceso a esta página. Activa este modo solo para documentos de confianza. El ajuste se mantiene hasta que recargues la página.',
          ]),
        )
      )
        trusted.value = true
    }
    onMounted(() => {
      const restored = loadInitialSchema(
        engine,
        workspace.advanced,
        profile,
        (error) => {
          canvasLoadFailed.value = true
          restoreError.value = documentError(error)
        },
      )
      if (restored || model.project.value || model.files.value)
        importedActions.value++
      if (business && restored) restoreDemoDestinations(engine)
      if (
        (business || template) &&
        restored === false &&
        !model.project.value &&
        !model.files.value &&
        !model.extensions.value
      ) {
        if (template) {
          engine.setCurrentTree(
            transformToTreeNode({ schema: template.schema }),
          )
          model.generate(engine.getCurrentTree())
          model.setExtensions({
            rules: template.rules,
            ruleScenarios: template.ruleScenarios,
          })
        } else
          installBusinessDemo(
            engine,
            model,
            hasMaterial(materials, 'Statistic') &&
              hasMaterial(materials, 'Progress'),
            businessTools && !legacyBusiness ? tools.travelConnectors() : [],
            reactionsDemo,
            translations,
            actionsDemo,
            hasMaterial(materials, 'ActionBar'),
            travelVariants,
          )
        saveSchema(engine, workspace.advanced, profile)
      } else if (demo && restored === false) {
        const project = createVariantsDemo(engine, documentOptions, structures)
        if (!model.project.value) {
          model.install(project)
          if (approval && businessTools) {
            const sample = tools.approvalDemo()
            model.setExtension('connectors', sample.connectors)
            model.setExtension('workflow', sample.workflow)
          } else if (structures && businessTools)
            model.setExtension('connectors', tools.orderConnectors())
        }
        saveSchema(engine, workspace.advanced, profile)
      } else if (restored && !model.project.value && !model.files.value) {
        try {
          model.generate(engine.getCurrentTree())
        } catch {
          // Older canvas saves remain editable and generation can report incompatibilities.
        }
      }
      try {
        model.restoreReconciliation(engine.getCurrentTree())
      } catch (error) {
        restoreError.value = documentError(error)
      }
      if (business && businessTools && !legacyBusiness)
        tools.seedTravelSecrets(secrets, workflowActions.value.connectors)
      onUnmounted(preview.connect(engine))
      onUnmounted(model.connectTranslations(engine.getCurrentTree()))
      rules.connect(engine.getCurrentTree())
      if (demo) openDataModel()
    })
    const navigateToCanvas = async (id?: string) => {
      engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
      activePane.value = 'workspace'
      if (!id) return
      await nextTick()
      const { operation, viewport } = engine.workbench.currentWorkspace
      const node = operation.tree.find((node) => node.id === id)
      if (!node) return
      operation.selection.select(node)
      viewport.findElementById(id)?.scrollIntoView?.({ block: 'nearest' })
    }
    function openTranslationJson() {
      activePane.value = 'workspace'
      selectedFile.value = 'ui'
      engine.workbench.setWorkbenchType('JSONTREE')
    }
    async function navigateTranslation(record: TranslationRecord) {
      const { componentId, property, setting, itemPath } = record
      let pending = true
      const takeFocus = () => {
        if (!pending) return
        pending = false
        return record.locale
      }
      if (!componentId) {
        openDataModel()
        definition.value = record.pointer
        focusModel.value = { property, takeFocus }
        return
      }
      const node = engine
        .getCurrentTree()
        .find((child) => child.id === componentId)
      if (!node || !setting || model.hasDraft.value)
        return openTranslationJson()
      focusSetting.value = { componentId, setting, itemPath, takeFocus }
      settingsRevision.value++
      await navigateToCanvas(componentId)
      activePane.value = 'settings'
    }
    const palette: PaletteGroup[] = [
      {
        title: 'sources.Inputs',
        sources: [
          Input,
          Password,
          NumberPicker,
          Rate,
          Slider,
          Select,
          TreeSelect,
          Cascader,
          Transfer,
          Checkbox,
          Radio,
          DatePicker,
          TimePicker,
          Upload,
          Switch,
          ObjectContainer,
        ],
      },
      {
        title: 'sources.Layouts',
        sources: [
          Card,
          FormGrid,
          FormTab,
          FormLayout,
          ...(advanced ? [] : [FormCollapse]),
          Space,
        ],
      },
      { title: 'sources.Actions', sources: [Button, Submit, Reset] },
      { title: 'sources.Arrays', sources: [ArrayCards, ArrayTable] },
      { title: 'sources.Displays', sources: [Text] },
      ...(props.advanced?.palette ?? []),
    ]
    const actionSettings = () => ({
      actionHost: previewHostCatalog(),
      actionWorkflow:
        businessTools && previewWorkflow.value
          ? previewWorkflow.value.steps
              .filter((step) => !step.kind)
              .map(({ id, name, role }) => ({
                id,
                name,
                role,
              }))
          : businessTools
            ? null
            : undefined,
      actionRules: businessTools
        ? (rules.previewRules.value?.rules ?? [])
            .filter((rule) => rule.enabled !== false)
            .map(({ id, name }) => ({ id, name }))
        : undefined,
      actionSources: businessTools
        ? tools.publishedSources(previewWorkflow.value, projectConnectors())
        : undefined,
      actionConnectors: businessTools
        ? (projectConnectors()?.connectors ?? []).map((item) => ({
            id: item.id,
            name: item.name,
            method: item.method,
            field: item.output.field,
            kind: item.output.kind,
            parameters: tools.connectorParameters(item),
          }))
        : undefined,
    })
    const filePanels = () =>
      (['JSONTREE', 'MARKUP'] as const).map((type) =>
        h(
          ViewPanel,
          { type, key: type, scrollable: false },
          {
            default: ({
              tree,
              onChange,
            }: {
              tree: TreeNode
              onChange: (tree: ITreeNode) => void
            }) =>
              h(
                ProjectFiles,
                {
                  tree,
                  model,
                  selection: selectedFile.value,
                  onSelect: (key: FileKey) => {
                    selectedFile.value = key
                  },
                  previewLabel: preview.label(),
                  previewFiles: preview.document.value?.exportDocuments(),
                  options: documentOptions,
                  markup: type === 'MARKUP' ? markupFormat.value : undefined,
                  business: !!businessTools,
                  editBusiness: businessJson?.render,
                  onSwitch: (format?: 'vue' | 'tsx') => {
                    if (format) markupFormat.value = format
                    engine.workbench.setWorkbenchType(
                      format ? 'MARKUP' : 'JSONTREE',
                    )
                  },
                  onGenerate: () => {
                    model.generate(tree)
                    saveSchema(engine, workspace.advanced, profile)
                  },
                  onModel: openDataModel,
                },
                {
                  form: ({ part }: { part: 'ui' | 'dataSchema' | 'data' }) =>
                    h(DocumentEditorWidget, {
                      class: 'studio-documents',
                      activePart: part,
                      hasDraft: model.hasDraft.value,
                      loadMonaco,
                      tree,
                      locale: exampleLocale.value,
                      showVisualSchema: false,
                      ...documentOptions,
                      documents: preview.document.value?.exportDocuments(),
                      draft: model.files.value,
                      onDraft: model.edit,
                      onModel: openDataModel,
                      onReload: () => {
                        if (
                          model.hasDraft.value &&
                          window.confirm(
                            message([
                              'Discard edits to the three form files?',
                              'Abandonner les modifications des trois fichiers du formulaire ?',
                              '¿Descartar cambios en los tres archivos del formulario?',
                            ]),
                          )
                        )
                          model.resetDraft()
                      },
                      onApply: model.apply,
                      onCanvas: preview.canvas,
                    }),
                  legacy: () =>
                    h(SchemaEditorWidget, {
                      tree,
                      onChange,
                      trusted: trusted.value,
                    }),
                  vue: () => {
                    const format = markupFormat.value
                    const markupDraft = markupDrafts[format]
                    return h(MarkupSchemaWidget, {
                      key: format,
                      vue: format === 'vue',
                      tree,
                      trusted: trusted.value,
                      draft: markupDraft.value,
                      onDraft: (draft?: MarkupDraft) => {
                        markupDraft.value = draft
                      },
                      onChange,
                      advanced,
                      charts,
                      chartProfile: props.chartProfile,
                      bundle: props.bundle,
                    })
                  },
                },
              ),
          },
        ),
      )
    const addSource = ({ node }: IResource, template?: ITreeNode[]) => {
      const workspace = engine.workbench.currentWorkspace
      if (!workspace || !node) return false
      const { tree, selection } = workspace.operation
      const nodes = template
        ? template.map((item) => TreeNode.create(item))
        : node.children
      const [added] = tree.append(...nodes)
      if (!added) return false
      if (engine.workbench.type !== 'FORMIVUEDESIGN')
        engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
      selection.select(added.id)
      menuOpen.value = false
      activePane.value = 'workspace'
      nextTick(() =>
        workspace.viewport
          .findElementById(added.id)
          ?.scrollIntoView?.({ block: 'nearest' }),
      )
      return true
    }
    // hook de debug d'ère (exemples) — inspection du moteur depuis la console
    ;(window as any).engine = engine
    return () => {
      const viewingDataModel = engine.workbench.type === 'DATAMODEL'
      const sidebarProps = {
        showNavTitle: true,
        activeKey: viewingDataModel ? 'dataModel' : sidebarTab.value,
        onChange: (key: string) => {
          if (key === 'dataModel') {
            openDataModel()
            return
          }
          sidebarTab.value = key
          if (viewingDataModel)
            engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
        },
      }
      return h(
        Designer,
        {
          engine,
          'data-advanced-pane': advanced ? activePane.value : undefined,
          'data-playground-pane': activePane.value,
          'data-menu-open': menuOpen.value,
          'data-expanded-workspace': expanded.value,
        },
        {
          default: () =>
            h(StudioPanel, null, {
              logo: () => [
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'studio-menu',
                    ref: menuButton,
                    'aria-controls': 'studio-preferences',
                    title: message([
                      'Studio menu',
                      'Menu du studio',
                      'Menú del estudio',
                    ]),
                    'aria-expanded': menuOpen.value,
                    'aria-label': message([
                      'Studio menu',
                      'Menu du studio',
                      'Menú del estudio',
                    ]),
                    onClick: () => {
                      menuOpen.value = !menuOpen.value
                    },
                  },
                  [
                    h(
                      'svg',
                      {
                        'aria-hidden': true,
                        width: 19,
                        height: 19,
                        viewBox: '0 0 24 24',
                        fill: 'none',
                        stroke: 'currentColor',
                        'stroke-width': 1.8,
                        'stroke-linecap': 'round',
                      },
                      [
                        h('path', {
                          d: menuOpen.value
                            ? 'M6 6l12 12M6 18 18 6'
                            : 'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
                        }),
                      ],
                    ),
                  ],
                ),
                h(LogoWidget),
              ],
              actions: () =>
                h(
                  ActionsWidget,
                  {
                    advanced: workspace.advanced,
                    profile,
                    bundle: props.bundle,
                    skipAutoSave: canvasLoadFailed.value,
                    business: business || !!template,
                    charts: workspace.charts,
                    chartsAvailable: props.chartsAvailable || charts,
                  },
                  {
                    previewSource: () =>
                      preview.picker(
                        model,
                        engine.workbench.type === 'PREVIEW',
                        () => {
                          activePane.value = 'workspace'
                          engine.workbench.setWorkbenchType('PREVIEW')
                        },
                        () => navigateToCanvas(),
                      ),
                    trust: () =>
                      h(
                        'button',
                        {
                          type: 'button',
                          disabled: trusted.value,
                          onClick: enableTrustedMode,
                          class:
                            'rounded border border-input px-2 py-1 text-xs',
                        },
                        trusted.value
                          ? message([
                              'Trusted JavaScript enabled',
                              'JavaScript de confiance activé',
                              'JavaScript de confianza activado',
                            ])
                          : message([
                              'Enable trusted JavaScript',
                              'Activer le JavaScript de confiance',
                              'Activar JavaScript de confianza',
                            ]),
                      ),
                    workspace: () =>
                      h(WorkspaceActions, {
                        ref: quickActions,
                        groups: palette,
                        expanded: expanded.value,
                        onExpand: (value: boolean) => {
                          expanded.value = value
                        },
                        canInsert: engine.workbench.type === 'FORMIVUEDESIGN',
                        onInsert: addSource,
                      }),
                  },
                ),
              default: () => [
                h(
                  'nav',
                  {
                    class: 'advanced-pane-navigation hidden',
                    'aria-label': GlobalRegistry.getDesignerMessage(
                      'advancedPanes.label',
                    ),
                  },
                  panes.map((pane) =>
                    h(
                      'button',
                      {
                        key: pane,
                        type: 'button',
                        'aria-pressed':
                          pane ===
                          (viewingDataModel ? 'dataModel' : activePane.value),
                        class:
                          'min-w-0 rounded-md px-2 py-2 text-sm font-medium wrap-anywhere aria-pressed:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
                        onClick: () => {
                          if (pane === 'dataModel') {
                            openDataModel()
                            return
                          }
                          activePane.value = pane
                          if (pane !== 'workspace' || viewingDataModel)
                            engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
                        },
                      },
                      [h(TextWidget, { token: `advancedPanes.${pane}` })],
                    ),
                  ),
                ),
                h(CompositePanel, sidebarProps, {
                  tools: businessTools
                    ? () =>
                        h(
                          'div',
                          {
                            role: 'group',
                            'aria-labelledby': 'business-tools-title',
                            class: 'studio-business',
                            'data-heading': message([
                              'Business',
                              'Métier',
                              'Negocio',
                            ]),
                          },
                          [
                            h(
                              'strong',
                              { id: 'business-tools-title', class: 'sr-only' },
                              message([
                                'Business tools',
                                'Outils métier',
                                'Herramientas de negocio',
                              ]),
                            ),
                            h(tools.RulesWidget, {
                              key: rulesSession.value,
                              modelValue: rules.editorRules.value,
                              scenarios: model.extensions.value
                                ?.ruleScenarios as RuleScenario[] | undefined,
                              editorPath: rules.editorPath.value,
                              toCanvas: rules.toCanvas,
                              'onUpdate:modelValue': rules.apply,
                              getTree: () => engine.getCurrentTree(),
                              httpAdapters: props.httpAdapters,
                              materials: props.advanced?.materials,
                              trusted: trusted.value,
                            }),
                            h(tools.ConnectorWidget, {
                              key: 'connectors-' + rulesSession.value,
                              workflow: model.extensions.value?.workflow as
                                WorkflowDocument | undefined,
                              modelValue: model.extensions.value?.connectors as
                                ConnectorDocument | undefined,
                              getTree: () => engine.getCurrentTree(),
                              'onUpdate:modelValue': (
                                doc?: ConnectorDocument,
                              ) => model.setExtension('connectors', doc),
                            }),
                            h(tools.WorkflowWidget, {
                              key: 'workflow-' + rulesSession.value,
                              profile: workflowProfile,
                              initialValues:
                                business && !legacyBusiness
                                  ? tools.travelInput()
                                  : undefined,
                              resources: tools.workflowResources(
                                workflowActions.value,
                              ),
                              execute: tools.workflowExecutor(
                                workflowActions.value,
                              ),
                              modelValue: model.extensions.value?.workflow as
                                WorkflowDocument | undefined,
                              getTree: () => engine.getCurrentTree(),
                              'onUpdate:modelValue': (doc?: WorkflowDocument) =>
                                model.setExtension('workflow', doc),
                            }),
                          ],
                        )
                    : undefined,
                  default: () => [
                    h(
                      CompositePanel.Item,
                      {
                        key: 'components',
                        title: 'advancedPanes.palette',
                        icon: 'Component',
                      },
                      {
                        default: () =>
                          h(PaletteWidget, {
                            groups: palette,
                            materials,
                            onInsert: addSource,
                          }),
                      },
                    ),
                    h(
                      CompositePanel.Item,
                      {
                        key: 'outline',
                        title: 'panels.OutlinedTree',
                        icon: 'Outline',
                      },
                      {
                        default: () =>
                          h(OutlineTreeWidget, {
                            renderTitle: (node: TreeNode) => {
                              const title = node.props?.title
                              const type = h(NodeTitleWidget, { node })
                              return typeof title === 'string' &&
                                title.trim() &&
                                !title.includes('{{')
                                ? h('span', { class: 'outline-field', title }, [
                                    h('strong', title),
                                    h('small', [type]),
                                  ])
                                : type
                            },
                          }),
                      },
                    ),
                    h(
                      CompositePanel.Item,
                      {
                        key: 'history',
                        title: 'panels.History',
                        icon: 'History',
                      },
                      { default: () => h(HistoryWidget) },
                    ),
                    h(CompositePanel.Item, {
                      key: 'dataModel',
                      title: 'advancedPanes.dataModel',
                      icon: 'DataTableSource',
                    }),
                  ],
                }),
                h(
                  Workspace,
                  { id: 'form' },
                  {
                    default: () =>
                      h(WorkspacePanel, null, {
                        default: () => [
                          business &&
                            h(BusinessDemoGuide, {
                              connected: !!businessTools && !legacyBusiness,
                              reactions: reactionsDemo,
                              actions: actionsDemo,
                              variants: !!travelVariants,
                              workshopHref: translations
                                ? undefined
                                : workshop.href,
                              onReport: (language, state, id) =>
                                translationManager.value?.openReport(
                                  language,
                                  state,
                                  id,
                                ),
                              onNavigate: navigateToCanvas,
                            }),
                          template &&
                            h(
                              'p',
                              {
                                class:
                                  'rounded border bg-background px-2 py-1 text-xs',
                              },
                              [
                                h('strong', template.title),
                                ' · ',
                                template.description,
                              ],
                            ),
                          h(ToolbarPanel, null, {
                            default: () => [
                              h(DesignerToolsWidget),
                              props.advanced?.settings?.GlobalActionManager &&
                                h(GlobalActionsWidget, {
                                  manager:
                                    props.advanced.settings.GlobalActionManager,
                                  tree: engine.getCurrentTree(),
                                  settings: actionSettings,
                                  onNavigate: navigateToCanvas,
                                }),
                              h(TranslationManager, {
                                ref: translationManager,
                                tree: engine.getCurrentTree(),
                                model,
                                locale: exampleLocale.value,
                                onNavigate: navigateTranslation,
                                onJson: openTranslationJson,
                                onConfigure: async () => {
                                  await navigateToCanvas(
                                    engine.getCurrentTree().id,
                                  )
                                  activePane.value = 'settings'
                                },
                              }),
                              h(ViewToolsWidget, {
                                use: ['FORMIVUEDESIGN', 'JSONTREE', 'MARKUP'],
                              }),
                            ],
                          }),
                          !businessTools &&
                            (model.extensions.value?.workflow ||
                              model.extensions.value?.connectors) &&
                            h(
                              'p',
                              { role: 'status', class: 'p-2 text-sm' },
                              message([
                                'This project includes business tools. Select Business or Full to use them.',
                                'Ce projet utilise des outils métier. Sélectionnez Business ou Full pour y accéder.',
                                'Este proyecto incluye herramientas de negocio. Selecciona Business o Full para usarlas.',
                              ]),
                            ),
                          props.unavailable &&
                            h(
                              'p',
                              { role: 'status', class: 'p-2 text-sm' },
                              message([
                                'Full is unavailable in this build. Business is active.',
                                'Full est indisponible dans cette distribution. Business est actif.',
                                'Full no está disponible en esta versión. Business está activo.',
                              ]),
                            ),
                          model.translationError.value &&
                            h(
                              'p',
                              {
                                role: 'alert',
                                class: 'p-2 text-sm text-destructive',
                              },
                              languageBlocker.value?.message ??
                                message([
                                  'Translation not applied. Check the selected variant and its link to the canvas.',
                                  'Traduction non appliquée. Vérifiez la variante sélectionnée et sa liaison avec le canevas.',
                                  'Traducción no aplicada. Revise la variante seleccionada y su vínculo con el lienzo.',
                                ]),
                            ),
                          restoreError.value &&
                            h(
                              'p',
                              {
                                role: 'alert',
                                class: 'p-2 text-sm text-destructive',
                              },
                              restoreError.value,
                            ),
                          h(
                            ViewportPanel,
                            { style: { height: '100%' } },
                            {
                              default: () => [
                                h(
                                  ViewPanel,
                                  { type: 'DATAMODEL', scrollable: false },
                                  {
                                    default: ({ tree }: { tree: any }) =>
                                      h(
                                        DataModelWidget,
                                        {
                                          loadMonaco,
                                          tree,
                                          model,
                                          options: previewOptions,
                                          initialTranslation: definition.value,
                                          translationFocus: focusModel.value,
                                          onVnodeUnmounted: () => {
                                            definition.value = undefined
                                          },
                                          locale: exampleLocale.value,
                                          searchable: true,
                                          demoHref: demo ? undefined : url.href,
                                          onGenerate: () => {
                                            model.generate(tree)
                                            saveSchema(
                                              engine,
                                              workspace.advanced,
                                              profile,
                                            )
                                          },
                                          onImport: openArchive,
                                          onJson: () => {
                                            selectedFile.value = 'ui'
                                            engine.workbench.setWorkbenchType(
                                              'JSONTREE',
                                            )
                                          },
                                          onNavigate: navigateToCanvas,
                                        },
                                        {
                                          preview: (draft) =>
                                            h(PreviewWidget, {
                                              tree,
                                              draft,
                                              onLocaleChange: selectLocale,
                                              studioPreview: true,
                                              materials:
                                                props.advanced?.materials,
                                            }),
                                        },
                                      ),
                                  },
                                ),
                                h(
                                  ViewPanel,
                                  { type: 'FORMIVUEDESIGN' },
                                  {
                                    placeholder: () =>
                                      h(CanvasWelcome, {
                                        onInsert: () =>
                                          quickActions.value?.openInsert(),
                                      }),
                                    default: () =>
                                      h(ComponentTreeWidget, {
                                        components: registry,
                                      }),
                                  },
                                ),
                                ...filePanels(),
                                h(
                                  ViewPanel,
                                  { type: 'PREVIEW', scrollable: !advanced },
                                  {
                                    default: ({ tree }: { tree: TreeNode }) =>
                                      !tree.children.length &&
                                      !preview.document.value &&
                                      !previewWorkflow.value &&
                                      !projectConnectors()?.connectors.length
                                        ? h(EmptyPreview, {
                                            onReturn: () => navigateToCanvas(),
                                          })
                                        : h(
                                            PreviewWidget,
                                            {
                                              tree,
                                              studioPreview: true,
                                              key: preview.revision.value,
                                              canvasOptions: previewOptions,
                                              onLocaleChange: selectLocale,
                                              trusted: trusted.value,
                                              materials:
                                                props.advanced?.materials,
                                              frame:
                                                props.advanced?.previewFrame,
                                              document: preview.document.value,
                                              rules: rules.previewRules.value,
                                            },
                                            {
                                              ...(businessTools &&
                                                previewWorkflow.value && {
                                                  footer: workflowFooter,
                                                }),
                                            },
                                          ),
                                  },
                                ),
                              ],
                            },
                          ),
                        ],
                      }),
                  },
                ),
                h(
                  SettingsPanel,
                  { title: 'advancedPanes.settings' },
                  {
                    default: () => [
                      h(SettingsTools),
                      h(SettingsForm, {
                        key: settingsRevision.value,
                        ...actionSettings(),
                        translationFocus: focusSetting.value,
                        profile: props.profile,
                        sections: props.advanced?.sections,
                        scope: settingsScope,
                        contracts: documentOptions.contracts,
                        languageEditing: {
                          blocker: languageBlocker.value,
                          formatError: documentError,
                        },
                        commitTranslation: model.commitTranslation,
                        translationModel: (id: string) => {
                          const bound = model.translationModel(
                            id,
                            engine.getCurrentTree(),
                          )
                          if (!bound) return
                          return {
                            ...bound,
                            openDefinition: (pointer: string) => {
                              openDataModel()
                              definition.value = pointer
                            },
                          }
                        },
                        // setters de la phase 6, référencés PAR NOM par les
                        // behaviors de la phase 4 — résolus ici (registre d'ère)
                        components: {
                          DataSourceSetter,
                          ReactionsSetter,
                          ValidatorSetter,
                          ...props.advanced?.settings,
                        },
                      }),
                    ],
                  },
                ),
              ],
            }),
        },
      )
    }
  },
})
