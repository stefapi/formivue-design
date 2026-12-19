import { computed, reactive, readonly, type ComputedRef } from 'vue'
import {
  createTranslationEditor,
  type TranslationEdit,
  type TranslationEditor,
  type TranslationEditorOptions,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'

export type TranslationMode = TranslationEdit['mode']
export type TranslationDraftIssue = 'empty' | 'expression'

export interface TranslationDraft<T extends TranslationTarget> {
  readonly source: string | undefined
  readonly disabledReason: TranslationEditor<T['kind']>['disabledReason']
  readonly rows: readonly Readonly<{
    locale: string
    mode: TranslationMode
    text: string
  }>[]
  readonly issues: ComputedRef<
    Readonly<Partial<Record<string, TranslationDraftIssue>>>
  >
  readonly dirty: ComputedRef<boolean>
  readonly canApply: ComputedRef<boolean>
  setText(locale: string, text: string): void
  setMode(locale: string, mode: TranslationMode): void
  reset(): void
  apply(
    current?: T,
    configuration?: TranslationEditorOptions,
  ): ReturnType<TranslationEditor<T['kind']>['apply']>
}

/** One editing session for one property. Only explicit changes reach the transformer. */
export function createTranslationDraft<T extends TranslationTarget>(
  target: T,
  options: TranslationEditorOptions,
): TranslationDraft<T> {
  const { node, kind, property } = target
  const languages = JSON.stringify(options.i18n)
  const initial = createTranslationEditor(target, options)
  const rows = reactive(
    initial.entries.map((entry) => ({
      locale: entry.locale,
      mode: entry.mode,
      text: entry.mode === 'override' ? entry.text : '',
    })),
  )
  function rowFor(locale: string) {
    const row = rows.find((item) => item.locale === locale)
    if (!row) throw new RangeError('Unknown translation locale')
    return row
  }
  function setMode(locale: string, mode: TranslationMode) {
    if (initial.disabledReason) return
    rowFor(locale).mode = mode
  }
  function setText(locale: string, text: string) {
    if (initial.disabledReason) return
    const row = rowFor(locale)
    row.mode = 'override'
    row.text = text
  }
  function reset() {
    initial.entries.forEach((entry, i) => {
      rows[i].mode = entry.mode
      rows[i].text = entry.mode === 'override' ? entry.text : ''
    })
  }
  const changes = computed(() => {
    const edits: Record<string, TranslationEdit> = {}
    rows.forEach(({ locale, mode, text }, i) => {
      const entry = initial.entries[i]
      if (
        mode === entry.mode &&
        (entry.mode !== 'override' || entry.text === text)
      )
        return
      edits[locale] = mode === 'override' ? { mode, text } : { mode }
    })
    return edits
  })
  const issues = computed(() => {
    const errors: Record<string, TranslationDraftIssue> = {}
    for (const { locale, mode, text } of rows) {
      if (mode !== 'override') continue
      if (!text) errors[locale] = 'empty'
      else if (text.includes('{{')) errors[locale] = 'expression'
    }
    return errors
  })
  const dirty = computed(() => Object.keys(changes.value).length > 0)
  const canApply = computed(
    () =>
      !initial.disabledReason &&
      dirty.value &&
      !Object.keys(issues.value).length,
  )
  function apply(current: T = target, configuration = options) {
    if (!canApply.value) throw new Error('No valid translation changes')
    const editor = createTranslationEditor(current, configuration)
    if (
      JSON.stringify(configuration.i18n) !== languages ||
      current.node !== node ||
      current.kind !== kind ||
      current.property !== property ||
      editor.source !== initial.source ||
      JSON.stringify(editor.entries) !== JSON.stringify(initial.entries)
    )
      throw new Error('Translation target changed')
    return editor.apply(changes.value)
  }
  return {
    source: initial.source,
    disabledReason: initial.disabledReason,
    rows: readonly(rows),
    issues,
    dirty,
    canApply,
    setText,
    setMode,
    reset,
    apply,
  }
}
