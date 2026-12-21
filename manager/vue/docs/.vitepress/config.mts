import { fileURLToPath } from 'node:url'
import { packageCatalog } from './api/catalog.mjs'
import { defineConfig } from 'vitepress'
import tailwindcss from '@tailwindcss/vite'

const resolve = (dir: string) => fileURLToPath(new URL(dir, import.meta.url))

export default defineConfig({
  title: 'Formivue',
  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      description: 'Build Vue forms with Formivue and the visual designer',
      themeConfig: navigation(false),
    },
    fr: {
      label: 'Français',
      lang: 'fr-FR',
      description:
        'Créer des formulaires Vue avec Formivue et le designer visuel',
      themeConfig: navigation(true),
    },
  },
  head: [
    [
      'link',
      { rel: 'icon', type: 'image/svg+xml', href: '/formivue-mark.svg' },
    ],
  ],
  vite: {
    publicDir: resolve('../../../../branding'),
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@formivue/vue': resolve('../../src'),
        '@formivue/reactive-vue': resolve('../../../reactive-vue/src'),
        '@formivue/core': resolve('../../../core/src'),
        '@formivue/grid': resolve('../../../grid/src'),
        '@formivue/json-schema': resolve('../../../json-schema/src'),
        '@formivue/shared': resolve('../../../shared/src'),
        '@formivue/path': resolve('../../../path/src'),
        '@formivue/reactive': resolve('../../../reactive/src'),
        '@formivue/validator': resolve('../../../validator/src'),
      },
    },
  },
  themeConfig: {
    logo: '/formivue-mark.svg',
    search: {
      provider: 'local',
      options: {
        locales: {
          fr: {
            translations: {
              button: {
                buttonText: 'Rechercher',
                buttonAriaLabel: 'Rechercher',
              },
              modal: {
                noResultsText: 'Aucun résultat pour',
                resetButtonTitle: 'Effacer',
                displayDetails: 'Afficher les détails',
                backButtonTitle: 'Retour',
                footer: {
                  selectText: 'Sélectionner',
                  navigateText: 'Naviguer',
                  closeText: 'Fermer',
                },
              },
            },
          },
        },
      },
    },
  },
})

function navigation(fr: boolean) {
  const home = fr ? '/fr/' : '/'
  const page = (slug: string, english: string, french: string) => ({
    text: fr ? french : english,
    link: home + 'guide/' + slug,
  })
  const catalog = Array.from(packageCatalog(fr))
  const apiGroup = (scope: string) => ({
    text: 'API ' + scope,
    collapsed: true,
    items: catalog
      .filter(([name]) => name.startsWith(scope + '/'))
      .map(([name, { slug }]) => ({
        text: name.split('/')[1],
        link: home + 'guide/api/' + slug,
      }))
      .sort((a, b) => a.text.localeCompare(b.text)),
  })
  return {
    ...(fr && {
      docFooter: { prev: 'Page précédente', next: 'Page suivante' },
      outline: { label: 'Sur cette page' },
      sidebarMenuLabel: 'Menu',
      returnToTopLabel: 'Retour en haut',
      langMenuLabel: 'Changer de langue',
      darkModeSwitchLabel: 'Apparence',
      skipToContentLabel: 'Aller au contenu',
    }),
    nav: [
      page('', 'Guide', 'Guide'),
      page('whats-new', 'What’s new', 'Nouveautés'),
      page('demos', 'Demos', 'Démos'),
      { text: 'GitHub', link: 'https://github.com/stefapi/formivue-design' },
    ],
    sidebar: [
      {
        text: fr ? 'Prise en main' : 'Getting started',
        items: [
          page('', 'Introduction', 'Introduction'),
          page('packages', 'Package guide', 'Bibliothèques'),
          page('documents', 'JSON files and fields', 'Fichiers JSON et champs'),
          page('whats-new', 'Formivue 3.1', 'Formivue 3.1'),
          page('demos', 'Demos and playgrounds', 'Démos et playgrounds'),
          page('designer', 'Designer and templates', 'Designer et modèles'),
          page('preview', 'Preview sources', 'Sources de l’aperçu'),
          page('structure-editor', 'Tree and JSON', 'Arbre et JSON'),
          page(
            'document-languages',
            'Multilingual forms',
            'Formulaires multilingues',
          ),
          page(
            'extensions',
            'Profiles and extensions',
            'Profils et extensions',
          ),
        ],
      },
      {
        text: fr ? 'Automatiser un formulaire' : 'Form automation',
        items: [
          page(
            'business',
            'Connectors and approvals',
            'Connecteurs et circuits',
          ),
          page('actions', 'Buttons and actions', 'Boutons et actions'),
          page(
            'action-walkthrough',
            'Rebuild the six travel buttons',
            'Reconstruire les six boutons de déplacement',
          ),
          page('reactions', 'Component reactions', 'Réactions des composants'),
        ],
      },
      {
        text: fr ? 'Référence' : 'Reference',
        items: [
          page('core', 'Core engine', 'Moteur de formulaires'),
          page('effects', 'Effects and lifecycle', 'Effets et cycle de vie'),
          page(
            'vue-components',
            'Vue components and hooks',
            'Composants et fonctions Vue',
          ),
          page('json-schema', 'JSON Schema', 'Schéma JSON'),
          page('validation', 'Validation', 'Validation'),
          page('reactive', 'Reactivity', 'Réactivité'),
          page('utilities', 'Utilities', 'Utilitaires'),
          page(
            'reactive-vs-vue',
            'Formivue and Vue reactivity',
            'Réactivité de Formivue et de Vue',
          ),
          page('ecosystem-bridges', 'Ecosystem integrations', 'Intégrations'),
        ],
      },
      apiGroup('@formivue'),
      apiGroup('@formivue-design'),
    ],
  }
}
