import { downloadJson } from '../../../shared/download'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import { defineComponent, h, ref, onUnmounted } from 'vue'
import { observer } from '@formivue/reactive-vue'
import { GlobalRegistry } from '@formivue-design/core'
import { useDesigner, TextWidget } from '@formivue-design/vue'
import { Button } from '@formivue-design/vue-ui'
// lucide a retiré les icônes de marque (@lucide/vue n'expose plus Github) :
// SVG inline du tracé d'origine lucide — mêmes attrs qu'une icône lucide.
const Github = defineComponent({
  name: 'LucideGithub',
  setup: () => () =>
    h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      [
        h('path', {
          d: 'M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4',
        }),
        h('path', { d: 'M9 18c-4.51 2-5-2-7-2' }),
      ],
    ),
})
import { LanguagePicker, message } from '../../../shared/language'
import { syncDesignerLanguage } from '../../../shared/designer-language'
import {
  bundles,
  fullAvailable,
  fixedBundle,
  hasBusinessTools,
} from '../profiles'
import { TemplateLibrary } from '@formivue-design/template-library'
import {
  projectTemplates,
  type ProjectTemplate,
} from '@formivue-design/templates'
import { saveSchema } from '../service'

export const ActionsWidget = observer(
  defineComponent({
    name: 'ActionsWidget',
    props: {
      advanced: Boolean,
      charts: Boolean,
      chartsAvailable: Boolean,
      business: Boolean,
      profile: String,
      bundle: String,
      skipAutoSave: Boolean,
    },
    setup(props, { slots }) {
      const designer = useDesigner()
      const saved = ref<boolean>()
      let savedTimer: ReturnType<typeof setTimeout>
      syncDesignerLanguage(GlobalRegistry, [
        'Formivue · Designer',
        'Formivue · Designer',
        'Formivue · Diseñador',
      ])
      onUnmounted(() => clearTimeout(savedTimer))
      const onSave = () => {
        try {
          saveSchema(designer, props.advanced, props.profile)
          saved.value = true
        } catch {
          saved.value = false
        }
        clearTimeout(savedTimer)
        savedTimer = setTimeout(() => (saved.value = undefined), 2500)
      }
      // Never replace an unreadable legacy save with the empty initial canvas.
      const saveBeforeNavigation = () => {
        if (!props.skipAutoSave)
          saveSchema(designer, props.advanced, props.profile)
      }
      function exampleUrl(demo: string, extra: Record<string, string> = {}) {
        const url = new URL(window.location.href)
        for (const key of ['demo', 'translations', 'legacy'])
          url.searchParams.delete(key)
        if (demo) {
          if (demo === 'business') url.searchParams.delete('profile')
          url.searchParams.set('demo', demo)
          if (
            !fixedBundle &&
            (props.bundle === 'light' || props.bundle === 'standard')
          )
            url.searchParams.set('bundle', 'business')
        }
        for (const [key, value] of Object.entries(extra))
          url.searchParams.set(key, value)
        return url.href
      }
      function workshop(
        demo: string,
        title: Parameters<typeof message>[0],
        extra?: Record<string, string>,
      ) {
        return h(
          'a',
          { href: exampleUrl(demo, extra), target: '_blank', rel: 'noopener' },
          [message(title), h('i', { 'aria-hidden': true }, '↗')],
        )
      }

      const business = props.business
      const modes = props.chartsAvailable
        ? (['standard', 'advanced', 'charts', 'live-documents'] as const)
        : (['standard', 'advanced'] as const)
      const modeUrl = (mode: (typeof modes)[number]) => {
        const url = new URL(window.location.href)
        url.searchParams.delete('bundle')
        if (mode === 'standard') url.searchParams.delete('mode')
        else url.searchParams.set('mode', mode)
        return url.href
      }
      return () =>
        h('div', { class: 'studio-actions' }, [
          h('div', { class: 'studio-modes' }, [
            h(
              'nav',
              {
                'aria-label': message([
                  'Designer mode',
                  'Mode du designer',
                  'Modo del diseñador',
                ]),
                class: 'flex gap-1 rounded-md border p-0.5',
              },
              modes.map((mode) => {
                const current =
                  mode ===
                  (props.charts
                    ? 'charts'
                    : props.advanced
                      ? 'advanced'
                      : 'standard')
                return h(
                  'a',
                  {
                    href: modeUrl(mode),
                    'aria-current': current ? 'page' : undefined,
                    class: [
                      'rounded px-2 py-1 text-xs font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
                      current && 'bg-accent text-accent-foreground',
                    ],
                    onClick: saveBeforeNavigation,
                  },
                  message(
                    (
                      {
                        standard: ['Standard', 'Standard', 'Estándar'],
                        advanced: ['Advanced', 'Avancé', 'Avanzado'],
                        charts: [
                          'Advanced + charts',
                          'Avancé + graphiques',
                          'Avanzado + gráficos',
                        ],
                        'live-documents': [
                          'Live demo',
                          'Démo en direct',
                          'Demo en directo',
                        ],
                      } as const
                    )[mode],
                  ),
                )
              }),
            ),
            h(TemplateLibrary, {
              class: 'studio-templates',
              title: message(['Templates', 'Modèles', 'Plantillas']),
              description: message([
                'Open a sample in a new tab. Each template keeps your saved changes separately.',
                'Ouvrez un exemple dans un nouvel onglet. Chaque modèle conserve vos modifications enregistrées séparément.',
                'Abre un ejemplo en otra pestaña. Cada plantilla conserva tus cambios por separado.',
              ]),
              templates: projectTemplates(message),
              href: (item: ProjectTemplate) => exampleUrl(item.id),
            }),
            h(
              'a',
              {
                href: exampleUrl(business ? '' : 'business'),
                target: business ? undefined : '_blank',
                rel: 'noopener',
                class:
                  'rounded border px-2 py-1 text-xs font-medium hover:bg-muted',
                onClick: business ? saveBeforeNavigation : undefined,
              },
              business
                ? message([
                    'Exit example',
                    'Quitter l’exemple',
                    'Salir del ejemplo',
                  ])
                : message([
                    'Business example',
                    'Exemple métier',
                    'Ejemplo de negocio',
                  ]),
            ),
          ]),
          h('div', { class: 'studio-preferences', id: 'studio-preferences' }, [
            h('label', [
              message(['Extensions', 'Extensions', 'Extensiones']),
              fixedBundle
                ? h(
                    'span',
                    {
                      'data-fixed-profile': fixedBundle,
                      class: 'rounded border px-2 py-1 text-xs',
                    },
                    fixedBundle[0].toUpperCase() + fixedBundle.slice(1),
                  )
                : h(
                    'select',
                    {
                      'aria-label': message([
                        'Extension profile',
                        'Profil des extensions',
                        'Perfil de extensiones',
                      ]),
                      class:
                        'h-8 rounded border border-input bg-background px-2 text-xs',
                      value: props.bundle ?? '',
                      onChange: (event: Event) => {
                        const next = (event.target as HTMLSelectElement).value
                        const url = new URL(window.location.href)
                        if (next) url.searchParams.set('bundle', next)
                        else url.searchParams.delete('bundle')
                        saveBeforeNavigation()
                        window.location.assign(url.href)
                      },
                    },
                    [
                      h(
                        'option',
                        { value: '' },
                        message([
                          'Mode defaults',
                          'Profil du mode',
                          'Perfil del modo',
                        ]),
                      ),
                      ...bundles
                        .filter(
                          (name) =>
                            name !== 'full' ||
                            (props.chartsAvailable && fullAvailable),
                        )
                        .map((name) =>
                          h(
                            'option',
                            { value: name },
                            name[0].toUpperCase() + name.slice(1),
                          ),
                        ),
                    ],
                  ),
            ]),
            h('label', [
              message(['Language', 'Langue', 'Idioma']),
              h(LanguagePicker),
            ]),
            slots.trust?.(),
            h(
              'nav',
              {
                class: 'studio-workshops',
                'aria-label': message(['Examples', 'Exemples', 'Ejemplos']),
              },
              [
                h(
                  'strong',
                  message([
                    'Guided examples · new tab',
                    'Ateliers · nouvel onglet',
                    'Ejemplos · pestaña nueva',
                  ]),
                ),
                workshop('variants', [
                  'Data model and variants',
                  'Modèle de données et variantes',
                  'Modelo de datos y variantes',
                ]),
                workshop('structures', [
                  'Order · tree and JSON',
                  'Commande · arbre et JSON',
                  'Pedido · árbol y JSON',
                ]),
                hasBusinessTools(fixedBundle) && [
                  workshop('business', [
                    'Travel · preview versions',
                    'Déplacement · versions à tester',
                    'Viaje · versiones de vista previa',
                  ]),
                  workshop(
                    'business',
                    [
                      'Translations and CSV',
                      'Traductions et CSV',
                      'Traducciones y CSV',
                    ],
                    { translations: '1' },
                  ),
                  workshop(
                    'business',
                    [
                      'Build the six buttons',
                      'Créer les six boutons',
                      'Crear los seis botones',
                    ],
                    { legacy: '5' },
                  ),
                  workshop('approval', [
                    'Approval and POST requests',
                    'Validation et requêtes POST',
                    'Aprobación y peticiones POST',
                  ]),
                ],
              ],
            ),
          ]),
          h('div', { class: 'studio-files' }, [
            slots.previewSource?.(),
            h(
              'a',
              {
                href: 'https://github.com/stefapi/formivue-design',
                target: '_blank',
                rel: 'noopener noreferrer',
                class: 'studio-github',
                title: message([
                  'Download Formivue on GitHub',
                  'Télécharger Formivue sur GitHub',
                  'Descargar Formivue en GitHub',
                ]),
              },
              [h(Github, { class: 'size-4', 'aria-hidden': true }), 'GitHub'],
            ),
            slots.workspace?.(),
            h(
              Button,
              { onClick: onSave },
              { default: () => h(TextWidget, { token: 'Save' }) },
            ),
            h(
              Button,
              {
                type: 'primary',
                onClick: () =>
                  downloadJson(
                    'formivue-schema.json',
                    transformToSchema(designer.getCurrentTree()),
                  ),
              },
              {
                default: () =>
                  message([
                    'Export canvas',
                    'Exporter le canevas',
                    'Exportar lienzo',
                  ]),
              },
            ),
            saved.value !== undefined
              ? h(
                  'span',
                  { class: 'text-xs text-muted-foreground', role: 'status' },
                  saved.value
                    ? message(['Saved ✓', 'Enregistré ✓', 'Guardado ✓'])
                    : message([
                        'Save failed',
                        'Échec de l’enregistrement',
                        'Error al guardar',
                      ]),
                )
              : null,
          ]),
        ])
    },
  }) as any,
) as any
