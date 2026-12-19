import { h, shallowReactive } from 'vue'
import type { TreeNode } from '@formivue-design/core'
import type { DocumentProject } from '@formivue-design/data-model'
import { validateRuleScenarios } from '@formivue/rules-inspector'
import { validateRuleDocument } from '@formivue/rules'
import {
  validateWorkflowDocument,
  toWorkflowGraph,
  type WorkflowDocument,
} from '@formivue/workflow/document'
import {
  validateConnectorDocument,
  createConnectorSecrets,
  type ConnectorDocument,
  type ConnectorSecrets,
} from '@formivue/connectors'
import { message } from '../../../shared/language'
import { copySecrets } from '../service/connector-secrets'
import type { createProjectRules } from '../service/project-rules'
import { workflowResources } from '../service/workflow-automation'
import { workflowFields } from './WorkflowWidget'

type Key =
  'rules' | 'connectors' | 'workflow' | 'ruleScenarios' | 'ruleBindings'
interface Draft {
  base: string | undefined
  text: string
  error?: string
  busy?: boolean
}

// Per studio instance. Only applied documents are persisted, never unfinished
// JSON (which can include credentials accidentally pasted by the author).
export function createBusinessJson(
  model: DocumentProject,
  rules: ReturnType<typeof createProjectRules>,
  secrets: ConnectorSecrets,
  getTree: () => TreeNode,
) {
  const drafts = shallowReactive(new Map<Key, Draft>())
  const current = (key: Key) =>
    JSON.stringify(
      key === 'rules' ? rules.canvasRules.value : model.extensions.value?.[key],
      null,
      2,
    )
  // The same bindings can be used by a different set of rules after a save.
  const revision = (key: Key, saved = current(key)) =>
    key === 'ruleBindings' ? JSON.stringify([saved, current('rules')]) : saved
  const template = (key: Key) =>
    JSON.stringify(
      key === 'workflow'
        ? toWorkflowGraph({
            version: '1.0',
            name: message([
              'Workflow',
              'Circuit de validation',
              'Circuito de aprobación',
            ]),
            steps: [
              {
                id: 'step-1',
                name: message(['Approval', 'Validation', 'Aprobación']),
                role: 'manager',
              },
            ],
          })
        : key === 'ruleScenarios' || key === 'ruleBindings'
          ? []
          : { version: '1.0', [key]: [] },
      null,
      2,
    )

  function parse(text: string): unknown {
    try {
      return JSON.parse(text)
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e
      const position = e.message.match(/line (\d+) column (\d+)/u)
      const location = position
        ? message(
            [
              'line {l}, column {c}',
              'ligne {l}, colonne {c}',
              'línea {l}, columna {c}',
            ],
            { l: position[1], c: position[2] },
          )
        : ''
      e.message =
        message(['Invalid JSON', 'JSON invalide', 'JSON no válido']) +
        (location ? ' · ' + location : '')
      throw e
    }
  }

  async function apply(key: Key, draft: Draft) {
    const pending = { ...draft, busy: true, error: undefined }
    drafts.set(key, pending)
    try {
      const doc = parse(draft.text)
      const connectors =
        key === 'connectors' ? await import('./ConnectorWidget') : undefined
      const editor =
        key === 'workflow' ? await import('./workflow-editor') : undefined
      // A project import, new edit or graphical save may have happened during loading.
      if (drafts.get(key) !== pending) return
      if (revision(key) !== draft.base) {
        drafts.set(key, draft)
        return
      }
      const workflow = model.extensions.value?.workflow as
        WorkflowDocument | undefined
      const invalid = () =>
        new Error(
          message([
            'Check fields and referenced steps or resources.',
            'Vérifiez les champs, les étapes et les ressources référencées.',
            'Compruebe los campos, pasos y recursos referenciados.',
          ]),
        )
      const resources = workflowResources({
        rules: rules.canvasRules.value,
        connectors: model.extensions.value?.connectors as
          ConnectorDocument | undefined,
      })
      if (key === 'ruleBindings') {
        rules.applyBindings(doc, getTree())
      } else if (key === 'ruleScenarios') {
        validateRuleScenarios(doc)
        // The simulator watches this extension and replays the applied cases.
        model.setExtension(key, doc.length ? doc : undefined)
      } else if (key === 'workflow') {
        validateWorkflowDocument(doc)
        if (
          !editor.validWorkflowDraft(doc, workflowFields(getTree()), resources)
        )
          throw invalid()
        model.setExtension(key, doc)
      } else {
        const used = workflow?.version === '2.0' ? workflow.steps : []
        if (key === 'rules') {
          validateRuleDocument(doc)
          const ids = new Set(
            doc.rules.filter((r) => r.enabled !== false).map((r) => r.id),
          )
          if (used.some((s) => s.kind === 'rule' && !ids.has(s.ref)))
            throw invalid()
          rules.applyCanvas(doc)
        } else {
          validateConnectorDocument(doc)
          const ids = new Set(doc.connectors.map((c) => c.id))
          if (
            used.some((s) => s.kind === 'connector' && !ids.has(s.ref)) ||
            !connectors.validProjectConnectors(doc, getTree(), workflow)
          )
            throw invalid()
          model.setExtension(key, doc.connectors.length ? doc : undefined)
          const keep = createConnectorSecrets()
          copySecrets(secrets, keep, doc)
          copySecrets(keep, secrets, doc)
        }
      }
      drafts.delete(key)
    } catch (e) {
      if (drafts.get(key) === pending)
        drafts.set(key, {
          ...draft,
          error: e instanceof Error ? e.message : String(e),
        })
    }
  }
  return {
    clear: () => drafts.clear(),
    render(key: Key) {
      const draft = drafts.get(key)
      const saved = current(key)
      if (key === 'ruleBindings' && !saved && !draft)
        return h(
          'p',
          { class: 'file-empty' },
          message([
            'Choose a field in a rule to create its binding.',
            'Choisissez un champ dans une règle pour créer sa liaison.',
            'Elija un campo en una regla para crear su enlace.',
          ]),
        )
      const base = revision(key, saved)
      const conflict = draft && base !== draft.base
      const value = draft?.text ?? saved ?? template(key)
      const edit = (text: string, error?: string) => {
        if (text === saved) drafts.delete(key)
        else drafts.set(key, { base: draft ? draft.base : base, text, error })
      }
      return h('div', { class: 'business-json', key }, [
        h('div', [
          h(
            'span',
            { role: conflict || draft?.error ? 'alert' : 'status' },
            conflict
              ? message([
                  'Project changed. Copy your edits before reloading.',
                  'Le projet a changé. Copiez vos modifications avant de recharger.',
                  'El proyecto cambió. Copie los cambios antes de recargar.',
                ])
              : draft?.error ||
                  (draft
                    ? message([
                        'Draft · Apply to sync',
                        'Brouillon · Appliquez pour synchroniser',
                        'Borrador · Aplique para sincronizar',
                      ])
                    : saved
                      ? message([
                          'Synced with editor',
                          'Synchronisé avec l’éditeur',
                          'Sincronizado con el editor',
                        ])
                      : message([
                          'New template',
                          'Nouveau modèle',
                          'Nueva plantilla',
                        ])),
          ),
          draft &&
            h(
              'button',
              {
                type: 'button',
                disabled: draft.busy,
                onClick: () => {
                  try {
                    edit(JSON.stringify(parse(value), null, 2))
                  } catch (e) {
                    edit(value, (e as Error).message)
                  }
                },
              },
              message(['Format', 'Formater', 'Formatear']),
            ),
          draft &&
            h(
              'button',
              { type: 'button', onClick: () => drafts.delete(key) },
              message([
                'Discard draft',
                'Abandonner le brouillon',
                'Descartar borrador',
              ]),
            ),
          h(
            'button',
            {
              type: 'button',
              disabled: !!(conflict || draft?.busy || (!draft && saved)),
              onClick: () => apply(key, draft ?? { base, text: value }),
            },
            message(['Apply JSON', 'Appliquer le JSON', 'Aplicar JSON']),
          ),
        ]),
        key === 'ruleBindings' &&
          h('details', [
            h(
              'summary',
              message([
                'Canvas paths',
                'Chemins du canevas',
                'Rutas del lienzo',
              ]),
            ),
            h('code', rules.availablePaths.value.join(' · ')),
          ]),
        h('textarea', {
          'aria-label': key + '.json',
          spellcheck: false,
          value,
          'aria-invalid': !!draft?.error,
          onInput: (e: Event) => edit((e.target as HTMLTextAreaElement).value),
        }),
      ])
    },
  }
}
