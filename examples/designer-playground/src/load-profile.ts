import { chartFeatures } from './chart-features'
import type { resolveProfile } from './profiles'

export async function loadProfile(config: ReturnType<typeof resolveProfile>) {
  const [editor, charts] = await Promise.all([
    !import.meta.env.NO_CODE_EDITOR && config.code
      ? import('@formivue-design/code-editor')
      : undefined,
    config.charts
      ? chartFeatures?.designer(
          config.bundle ? null : config.workspace.chartProfile,
        )
      : undefined,
  ])
  const advanced =
    import.meta.env.NO_ADVANCED || !config.advanced
      ? undefined
      : import.meta.env.NO_BUSINESS ||
          (!import.meta.env.BUSINESS_ONLY && config.bundle === 'standard')
        ? (await import('./standard-extensions')).createStandardPlayground()
        : (await import('./extensions')).createAdvancedPlayground([
            ...(editor ? [editor.codeEditor] : []),
            ...(charts ? [charts.chartExtension] : []),
          ])
  return { editor, charts, advanced }
}
