// Mount Preview inside a Designer workspace. Build a trusted local script at /preview.js that calls mountPreview inside the same-origin frame.
// Montez Preview dans un espace Designer. Le script local de confiance /preview.js doit appeler mountPreview dans le cadre de même origine.
import { h } from 'vue'
import { Sandbox, renderSandboxContent } from '@formivue-design/vue-sandbox'
export const Preview = () =>
  h(Sandbox, {
    scope: { locale: 'fr' },
    jsAssets: ['/preview.js'],
    cssAssets: ['/preview.css'],
  })
export function mountPreview() {
  renderSandboxContent((scope) =>
    h('p', scope.locale === 'fr' ? 'Ville' : 'City'),
  )
}
