/// <reference types="vite/client" />

// Phase 7 (7.1) — bootstrap du playground : l'App vit dans ./app (montable
// en isolation par la suite a11y 7.3), ici createApp(...).use(codeEditor).mount('#root') —
// l'ère faisait ReactDOM.render(<App/>, #root).
import { createApp, h } from 'vue'
import './styles.css'
import { chartFeatures } from './chart-features'
import { loadProfile } from './load-profile'
import { resolveProfile } from './profiles'

async function mountPlayground() {
  const params = new URLSearchParams(window.location.search)
  const config = resolveProfile(params)
  const requested = params.get('profile')
  const profile =
    requested === 'business' || requested === 'advanced'
      ? requested
      : 'developer'
  if (params.get('mode') === 'live-documents' && chartFeatures) {
    const { mountLiveDocuments } = await chartFeatures.live()
    mountLiveDocuments()
    return
  }
  const [{ App }, { editor, charts, advanced }] = await Promise.all([
    import('./app'),
    loadProfile(config),
  ])
  const render = () =>
    h(App, {
      profile,
      advanced,
      chartsAvailable: !!chartFeatures,
      chartProfile: charts?.profile,
      bundle: config.bundle,
      workspace: config.workspace,
      unavailable: config.unavailable,
    })
  const app = createApp({
    render: charts
      ? () => h(charts.ChartDesignerLocale, null, { default: render })
      : render,
  })
  if (editor) {
    editor.setNpmCDNRegistry(
      `${import.meta.env.BASE_URL}editor-assets`,
      'monaco/vs',
    )
    app.use(editor.codeEditor)
  }
  if (!import.meta.env.NO_BUSINESS && advanced?.materials.Address) {
    const [{ AddressProvidersKey }, { demoAddresses }] = await Promise.all([
      import('@formivue-design/shadcn-advanced-runtime/location'),
      import('./service/demo-addresses'),
    ])
    app.provide(AddressProvidersKey, { default: demoAddresses })
  }
  app.mount('#root')
}

void mountPlayground()
