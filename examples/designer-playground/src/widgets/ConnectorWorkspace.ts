import { isTravelPost, travelSamples } from '../service/travel-connectors'
import {
  playgroundTransport,
  isPlaygroundPost,
} from '../service/structure-demo'
import { useCodeEditor } from '@formivue-design/vue-settings-form'
import { defineComponent, h, nextTick, ref, type PropType } from 'vue'
import type {
  ConnectorDocument,
  RestConnector,
  ConnectorSecrets,
} from '@formivue/connectors'
import {
  ConnectorBuilder,
  validConnectorDraft,
  type ConnectorField,
} from '@formivue-design/connector-builder'
import { exampleLanguage, message } from '../../../shared/language'
import { normalize } from './palette-search'
import { businessIcon } from './businessButton'
import './connectors.css'

export const ConnectorWorkspace = defineComponent({
  props: {
    modelValue: { type: Object as PropType<ConnectorDocument>, required: true },
    secrets: Object as PropType<ConnectorSecrets>,
    invalidBodies: Object as PropType<Set<string>>,
    fields: { type: Array as PropType<ConnectorField[]>, required: true },
  },
  emits: ['update:modelValue', 'bodyValidity'],
  setup(props, { emit }) {
    const loader = useCodeEditor()?.loader
    const query = ref('')
    const active = ref<string>()
    const root = ref<HTMLElement>()
    const search = ref<HTMLInputElement>()
    function select(id?: string) {
      active.value = id
      nextTick(() => {
        const target = root.value?.querySelector<HTMLElement>(
          id ? '.fv-rest-request input' : '.connector-add',
        )
        target?.focus({ preventScroll: true })
        root.value
          ?.querySelector('[aria-current=true]')
          ?.scrollIntoView?.({ block: 'nearest' })
        target?.scrollIntoView?.({ block: 'nearest' })
      })
    }
    return () => {
      const { connectors } = props.modelValue
      const current =
        connectors.find((c) => c.id === active.value) ?? connectors[0]
      const labels = new Map(
        props.fields.map((f) => [f.path, f.label || f.path]),
      )
      const term = normalize(query.value)
      const entries = connectors.map((item) => {
        const target = labels.get(item.output.field) || item.output.field
        return {
          item,
          target,
          valid:
            !props.invalidBodies?.has(item.id) &&
            validConnectorDraft(
              { version: '1.0', connectors: [item] },
              props.fields,
            ),
        }
      })
      const matches = entries.filter(({ item, target }) =>
        normalize(
          [
            item.name,
            item.method,
            item.url,
            item.output.path,
            item.output.field,
            target,
            ...item.parameters.map((p) => p.name),
          ].join(' '),
        ).includes(term),
      )
      const issue = entries.find((e) => !e.valid && !matches.includes(e))
      const title = message(['Connectors', 'Connecteurs', 'Conectores'])
      const placeholder = message([
        'Name, URL or field',
        'Nom, URL ou champ',
        'Nombre, URL o campo',
      ])
      function navigation({
        add,
        addFrom,
      }: {
        add: () => void
        addFrom: (preset: Omit<RestConnector, 'id'>) => void
      }) {
        const choices = props.fields.find((f) => f.options)
        const example = () =>
          addFrom({
            name: message(['Cities', 'Villes', 'Ciudades']),
            method: 'GET',
            url: '/formivue-cities.json',
            parameters: [],
            output: {
              kind: 'options',
              field: choices?.path ?? '',
              path: 'cities',
              label: 'name',
              value: 'id',
            },
          })
        return h('nav', { class: 'connector-nav', 'aria-label': title }, [
          h('h3', [
            businessIcon('connectors'),
            title,
            h('span', connectors.length),
          ]),
          connectors.length > 0 &&
            h('input', {
              type: 'search',
              ref: search,
              placeholder,
              'aria-label': placeholder,
              value: query.value,
              onInput: (e: Event) => {
                query.value = (e.target as HTMLInputElement).value
              },
              onKeydown: (e: KeyboardEvent) => {
                if (e.isComposing) return
                if (e.key === 'Escape' && query.value) {
                  e.preventDefault()
                  query.value = ''
                }
                if (e.key === 'Enter' && matches.length) {
                  e.preventDefault()
                  select(matches[0].item.id)
                }
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  root.value
                    ?.querySelector<HTMLButtonElement>(
                      '.connector-links button',
                    )
                    ?.focus()
                }
              },
            }),
          connectors.length > 0 &&
            h(
              'div',
              {
                class: 'connector-links',
                onKeydown: (e: KeyboardEvent) => {
                  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
                  e.preventDefault()
                  const target = e.target as HTMLElement
                  const next =
                    e.key === 'ArrowDown'
                      ? target.nextElementSibling
                      : (target.previousElementSibling ?? search.value)
                  if (next instanceof HTMLElement) next.focus()
                },
              },
              matches.length
                ? matches.map(({ item, target, valid }) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        key: item.id,
                        'aria-current': current === item ? 'true' : undefined,
                        onClick: () => select(item.id),
                      },
                      [
                        h('span', { 'data-method': item.method }, item.method),
                        h('span', { class: 'connector-caption' }, [
                          h('strong', item.name || item.id),
                          h(
                            'small',
                            target
                              ? '→ ' + target
                              : message([
                                  'No target',
                                  'Sans cible',
                                  'Sin destino',
                                ]),
                          ),
                          !valid &&
                            h(
                              'em',
                              message([
                                'Incomplete',
                                'À compléter',
                                'Incompleto',
                              ]),
                            ),
                        ]),
                      ],
                    ),
                  )
                : [
                    h(
                      'p',
                      { role: 'status' },
                      message([
                        'No matches',
                        'Aucun résultat',
                        'Sin resultados',
                      ]),
                    ),
                  ],
            ),
          h(
            'button',
            { class: 'connector-add', type: 'button', onClick: add },
            message([
              'Add connector',
              'Ajouter un connecteur',
              'Añadir conector',
            ]),
          ),
          issue &&
            h(
              'button',
              {
                class: 'connector-issue',
                type: 'button',
                onClick: () => {
                  query.value = ''
                  select(issue.item.id)
                },
              },
              message(['Check', 'Vérifier', 'Revisar']) +
                ' · ' +
                (issue.item.name || issue.item.id),
            ),
          h('details', { open: !connectors.length }, [
            h(
              'summary',
              message(['Local example', 'Exemple local', 'Ejemplo local']),
            ),
            h(
              'p',
              message([
                'Populate a Select with cities, then run the connector in Preview.',
                'Alimentez un champ Select avec les villes, puis exécutez le connecteur dans Aperçu.',
                'Carga ciudades en un Select y ejecuta el conector en Vista previa.',
              ]),
            ),
            h('code', 'GET /formivue-cities.json'),
            h('code', 'cities → name / id'),
            choices &&
              h(
                'button',
                {
                  type: 'button',
                  class: 'connector-example',
                  onClick: example,
                },
                message(['Use example', 'Utiliser l’exemple', 'Usar ejemplo']) +
                  ' · ' +
                  (choices.label || choices.path),
              ),
          ]),
        ])
      }
      function update(doc: ConnectorDocument) {
        emit('update:modelValue', doc)
        const next = doc.connectors
        if (next.length !== connectors.length) {
          query.value = ''
          const i =
            next.length > connectors.length
              ? next.length - 1
              : Math.min(connectors.indexOf(current), next.length - 1)
          select(next[i]?.id)
        } else if (
          current &&
          next.find((c) => c.id === current.id)?.parameters.length >
            current.parameters.length
        ) {
          nextTick(() => {
            const rows = root.value?.querySelectorAll('.fv-rest-param')
            if (rows?.length)
              rows[rows.length - 1].querySelector('input')?.focus()
          })
        }
      }
      return h('div', { ref: root, class: 'connector-workspace' }, [
        h(
          ConnectorBuilder,
          {
            modelValue: props.modelValue,
            loadMonaco: loader ? () => loader.init() : undefined,
            fields: props.fields,
            samples:
              current?.method === 'POST' && isTravelPost(current.url)
                ? travelSamples()
                : undefined,
            secrets: props.secrets,
            transport: playgroundTransport,
            isSimulated: isPlaygroundPost,
            locale: exampleLanguage.value,
            activeConnectorId: current?.id,
            onBodyValidity: (id: string, valid: boolean) =>
              emit('bodyValidity', id, valid),
            'onUpdate:modelValue': update,
          },
          { navigation },
        ),
      ])
    }
  },
})
