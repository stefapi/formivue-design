import { chartFeatures, type ChartProfile } from './chart-features'

// This choice changes available extensions, independently of settings visibility.
export const fullAvailable = !!chartFeatures?.full
export const bundles = ['light', 'standard', 'business', 'full'] as const
export type Bundle = (typeof bundles)[number]
export const fixedBundle = bundles.find(
  (name) => import.meta.env.MODE === 'profile-' + name,
)
export const standardFamilies = [
  'selection',
  'inputs',
  'display',
  'data',
  'navigation',
  'actions',
] as const

export interface ProfileWorkspace {
  advanced: boolean
  charts: boolean
  chartProfile: ChartProfile
}

export function resolveProfile(params: URLSearchParams) {
  const requested = params.get('bundle')?.toLowerCase()
  const selected = fixedBundle ?? bundles.find((name) => name === requested)
  const unavailable = selected === 'full' && !fullAvailable
  const bundle = unavailable ? 'business' : selected
  const mode = params.get('mode')
  const charts = mode === 'charts' && !!chartFeatures
  const workspace: ProfileWorkspace = {
    advanced:
      charts ||
      mode === 'advanced' ||
      (!chartFeatures && (mode === 'charts' || mode === 'live-documents')),
    charts,
    chartProfile: charts ? chartFeatures.profile(params.get('charts')) : 'all',
  }
  return {
    bundle,
    unavailable,
    workspace,
    advanced: bundle
      ? bundle !== 'light'
      : workspace.advanced || params.get('demo') === 'business',
    charts: bundle ? bundle === 'full' : charts,
    code: !bundle || bundle === 'full',
  }
}

export function hasBusinessTools(bundle?: Bundle) {
  return bundle !== 'light' && bundle !== 'standard'
}
