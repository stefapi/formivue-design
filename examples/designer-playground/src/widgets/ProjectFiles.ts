import { defineComponent, h, ref, type PropType } from 'vue'
import type { createBusinessJson } from './BusinessJson'
import { useObserver } from '@formivue/reactive-vue'
import { isEqual } from '@formivue/shared'
import type { TreeNode } from '@formivue-design/core'
import {
  formDocumentFileNames,
  type DocumentProject,
} from '@formivue-design/data-model'
import { downloadJson } from '@formivue-design/data-model/ui'
import {
  transformToFormDocuments,
  type CompileFormDocumentOptions,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import { message, type Message } from '../../../shared/language'
import { documentError } from '../document-messages'

const descriptions = {
  ui: [
    'Layout, components and data bindings.',
    'Disposition, composants et liaisons aux données.',
    'Distribución, componentes y enlaces de datos.',
  ],
  dataSchema: [
    'Field types, constraints and validation.',
    'Types des champs, contraintes et validations.',
    'Tipos de campos, restricciones y validaciones.',
  ],
  data: [
    'Initial values for the preview.',
    'Valeurs initiales de l’aperçu.',
    'Valores iniciales de la vista previa.',
  ],
  legacy: [
    'Formivue schema. Valid edits directly change the canvas.',
    'Schéma Formivue. Toute modification valide change directement le canevas.',
    'Esquema Formivue. Los cambios válidos modifican el lienzo directamente.',
  ],
  rules: [
    'Business rules and actions.',
    'Conditions et actions des règles métier.',
    'Reglas de negocio y acciones.',
  ],
  connectors: [
    'Requests and response mappings.',
    'Requêtes et correspondances des réponses.',
    'Peticiones y asignaciones de respuestas.',
  ],
  workflow: [
    'Approval steps and transitions.',
    'Étapes et transitions du circuit de validation.',
    'Pasos y transiciones del flujo de aprobación.',
  ],
  ruleScenarios: [
    'Simulator cases. Each requires a unique name, input and expected results.',
    'Scénarios du simulateur. Chaque test requiert un nom unique, des entrées et des résultats attendus.',
    'Casos del simulador. Cada prueba requiere un nombre único, entradas y resultados esperados.',
  ],
  ruleBindings: [
    'Keep each ID and change its path to redirect all matching rule references.',
    'Gardez chaque identifiant et modifiez son chemin pour rediriger toutes les références des règles.',
    'Conserve cada ID y cambie su ruta para redirigir las referencias de las reglas.',
  ],
  vue: [
    'Vue TSX generated from the canvas. Edit FormLayout and fields with static JSON values. Keep existing keys and omit key for new fields.',
    'Modifiez FormLayout et les champs avec des valeurs JSON statiques. Conservez les key existantes et omettez key pour un nouveau champ.',
    'Edite FormLayout y los campos con valores JSON estáticos. Conserve las claves y omita key para campos nuevos.',
  ],
} satisfies Record<string, Message>
export type FileKey = keyof typeof descriptions
const formFiles = Object.keys(formDocumentFileNames) as (keyof FormDocuments)[]
const businessFiles = [
  'rules',
  'connectors',
  'workflow',
  'ruleScenarios',
  'ruleBindings',
] as const
const titles = {
  ui: ['Layout', 'Interface', 'Interfaz'],
  dataSchema: ['Validation', 'Validation', 'Validación'],
  data: ['Initial values', 'Valeurs initiales', 'Valores iniciales'],
  legacy: ['Canvas schema', 'Schéma du canevas', 'Esquema del lienzo'],
  rules: ['Rules', 'Règles', 'Reglas'],
  connectors: ['Connectors', 'Connecteurs', 'Conectores'],
  workflow: [
    'Approval workflow',
    'Circuit de validation',
    'Flujo de aprobación',
  ],
  ruleScenarios: [
    'Test scenarios',
    'Scénarios de test',
    'Escenarios de prueba',
  ],
  ruleBindings: ['Field bindings', 'Liaisons des champs', 'Enlaces de campos'],
} satisfies Record<Exclude<FileKey, 'vue'>, Message>
const names = {
  ...formDocumentFileNames,
  legacy: 'formivue-schema.json',
  vue: 'Form.tsx',
  rules: 'rules.json',
  connectors: 'connectors.json',
  workflow: 'workflow.json',
  ruleScenarios: 'ruleScenarios.json',
  ruleBindings: 'ruleBindings.json',
}
const button = (label: string, onClick: () => void) =>
  h('button', { type: 'button', onClick }, label)

export const ProjectFiles = defineComponent({
  props: {
    model: { type: Object as PropType<DocumentProject>, required: true },
    tree: { type: Object as PropType<TreeNode>, required: true },
    options: Object as PropType<CompileFormDocumentOptions>,
    previewLabel: String,
    previewFiles: Object as PropType<FormDocuments>,
    markup: String as PropType<'vue' | 'tsx'>,
    selection: { type: String as PropType<FileKey>, required: true },
    onSelect: {
      type: Function as PropType<(key: FileKey) => void>,
      required: true,
    },
    business: Boolean,
    editBusiness: Function as PropType<
      ReturnType<typeof createBusinessJson>['render']
    >,
    onSwitch: {
      type: Function as PropType<(format?: 'vue' | 'tsx') => void>,
      required: true,
    },
    onModel: { type: Function as PropType<() => void>, required: true },
    onGenerate: { type: Function as PropType<() => void>, required: true },
  },
  setup(props, { slots }) {
    useObserver()
    const compare = ref(false)
    const error = ref('')
    const model = props.model
    const select = (key: FileKey) => {
      error.value = ''
      compare.value = false
      props.onSelect(key)
    }
    const archive = () => {
      try {
        downloadJson(
          'formivue.project.json',
          model.exportArchive(props.tree.serialize()),
        )
        error.value = ''
      } catch (e) {
        error.value = documentError(e)
      }
    }
    const reconcile = () => {
      try {
        if (!model.reconciliation.value) props.onGenerate()
        if (model.reconciliation.value) props.onModel()
        compare.value = false
        error.value = ''
      } catch (e) {
        error.value = documentError(e)
      }
    }
    return () => {
      const key = props.markup ? 'vue' : props.selection
      const form = key === 'ui' || key === 'dataSchema' || key === 'data'
      const business = !form && key !== 'vue' && key !== 'legacy'
      const editable = business ? props.editBusiness?.(key) : undefined
      const extensions = model.extensions.value
      const files = model.files.value
      const canvas = message(['Canvas', 'Canevas', 'Lienzo'])
      const project = message(['Project', 'Projet', 'Proyecto'])
      const draft = message(['Draft', 'Brouillon', 'Borrador'])
      const readOnly = message(['Read only', 'Lecture seule', 'Solo lectura'])
      const preview = message(['Preview', 'Aperçu', 'Vista previa'])
      const group = message(['Business', 'Métier', 'Negocio'])
      let generated: FormDocuments | undefined
      let issue = ''
      if (form) {
        try {
          generated = transformToFormDocuments(
            props.tree,
            undefined,
            props.options,
          )
        } catch (e) {
          issue = documentError(e)
        }
      }
      let previewSource = props.previewLabel ?? canvas
      if (form && props.previewFiles) {
        let matches = false
        try {
          matches =
            !!files &&
            formFiles.every((part) =>
              isEqual(JSON.parse(files[part]), props.previewFiles?.[part]),
            )
        } catch {
          /* An incomplete draft cannot match the active preview. */
        }
        if (!matches)
          previewSource +=
            ' · ' +
            message([
              'Files differ',
              'Fichiers différents',
              'Archivos diferentes',
            ])
      }
      let different = false
      if (files && generated) {
        try {
          different = !isEqual(JSON.parse(files.ui), generated.ui)
        } catch {
          different = true
        }
      }
      const showCanvas = compare.value && different && !!generated
      const source = showCanvas
        ? generated?.[key as keyof FormDocuments]
        : business
          ? extensions?.[key]
          : undefined
      const body = JSON.stringify(source, null, 2)
      const option = (id: keyof typeof titles) =>
        h('option', { value: id }, message(titles[id]) + ' · ' + names[id])
      const tab = (label: string, pressed: boolean, action: () => void) =>
        h(
          'button',
          { type: 'button', 'aria-pressed': pressed, onClick: action },
          label,
        )
      const hasBusiness =
        props.business ||
        businessFiles.some((k) => extensions?.[k] !== undefined)
      const location = business
        ? project
        : key === 'legacy' || key === 'vue' || showCanvas || !files
          ? canvas
          : [model.selected.value || project, model.hasDraft.value && draft]
              .filter(Boolean)
              .join(' · ')
      return h('section', { class: 'project-files' }, [
        h('header', [
          h(
            'nav',
            { 'aria-label': message(['Sources', 'Sources', 'Fuentes']) },
            [
              tab(
                message(['Form', 'Formulaire', 'Formulario']),
                form || key === 'legacy',
                () => {
                  select('ui')
                  if (props.markup) props.onSwitch()
                },
              ),
              hasBusiness &&
                tab(group, business, () => {
                  select('rules')
                  if (props.markup) props.onSwitch()
                }),
              tab('Form.vue', props.markup === 'vue', () =>
                props.onSwitch('vue'),
              ),
              tab('Vue TSX', props.markup === 'tsx', () =>
                props.onSwitch('tsx'),
              ),
            ],
          ),
          !props.markup &&
            h(
              'select',
              {
                'aria-label': message([
                  'JSON document',
                  'Document JSON',
                  'Documento JSON',
                ]),
                value: key,
                onChange: (e: Event) =>
                  select((e.target as HTMLSelectElement).value as FileKey),
              },
              [
                h('optgroup', { label: project }, formFiles.map(option)),
                h('optgroup', { label: canvas }, [option('legacy')]),
                hasBusiness &&
                  h('optgroup', { label: group }, businessFiles.map(option)),
              ],
            ),
          h('strong', [
            location,
            ((business && !editable) || showCanvas) && ' · ' + readOnly,
          ]),
          button(
            message([
              'Download project',
              'Télécharger le projet',
              'Descargar proyecto',
            ]),
            archive,
          ),
          h(
            'p',
            props.markup === 'vue'
              ? message([
                  'Edit fields in template and layoutProps in script setup. Keep existing keys. Use :prop for JSON values.',
                  'Modifiez les champs dans template et layoutProps dans script setup. Gardez les clés existantes. Utilisez :prop pour les valeurs JSON.',
                  'Edite los campos en template y layoutProps en script setup. Conserve las claves. Use :prop para valores JSON.',
                ])
              : message(descriptions[key]),
          ),
          form && h('small', preview + ' · ' + previewSource),
          body &&
            button(
              editable
                ? message([
                    'Download saved JSON',
                    'Télécharger le JSON enregistré',
                    'Descargar JSON guardado',
                  ])
                : message(['Download', 'Télécharger', 'Descargar']),
              () => downloadJson(names[key], body),
            ),
          form &&
            files &&
            generated &&
            !different &&
            key === 'ui' &&
            h(
              'small',
              message([
                'Matches canvas',
                'Conforme au canevas',
                'Coincide con el lienzo',
              ]),
            ),
          different &&
            h('aside', [
              h(
                'span',
                message([
                  'ui.json differs from the canvas.',
                  'ui.json diffère du canevas.',
                  'ui.json difiere del lienzo.',
                ]),
              ),
              button(
                showCanvas
                  ? message([
                      'Back to files',
                      'Retour aux fichiers',
                      'Volver a archivos',
                    ])
                  : message([
                      'View canvas JSON',
                      'Voir le JSON du canevas',
                      'Ver JSON del lienzo',
                    ]),
                () => {
                  compare.value = !compare.value
                },
              ),
              model.project.value &&
                !model.hasDraft.value &&
                !model.selected.value &&
                button(
                  message([
                    'Sync from canvas',
                    'Actualiser depuis le canevas',
                    'Actualizar desde el lienzo',
                  ]),
                  reconcile,
                ),
            ]),
          (error.value || issue) &&
            h('aside', { role: 'alert' }, error.value || issue),
        ]),
        editable ??
          (body
            ? h('textarea', {
                readonly: true,
                'aria-label': names[key],
                value: body,
                spellcheck: false,
              })
            : business
              ? h('p', { class: 'file-empty' }, [
                  h('strong', names[key]),
                  message([
                    'No saved definition. Use the business tools to configure it.',
                    'Aucune définition enregistrée. Configurez-la dans les outils métier.',
                    'Sin definición guardada. Use las herramientas de negocio para configurarla.',
                  ]),
                ])
              : props.markup
                ? slots.vue?.()
                : key === 'legacy'
                  ? slots.legacy?.()
                  : slots.form?.({ part: key })),
      ])
    }
  },
})
