import {
  shallowReactive,
  shallowRef,
  triggerRef,
  watch,
  unref,
  type Ref,
} from 'vue'
import {
  createFormDocument,
  type CompileFormDocumentOptions,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import { hasSameFormDocumentDefinition } from './document-files'

export function useDocumentPreview(
  options: Omit<CompileFormDocumentOptions, 'locale'> & {
    locale?: string | Readonly<Ref<string | undefined>>
  } = {},
) {
  const document = shallowRef<ReturnType<typeof createFormDocument>>()

  let locale = unref(options.locale)
  function setLocale(next?: string) {
    const current = document.value
    current?.setLocale(next)
    locale = next
    triggerRef(document)
  }
  if (typeof options.locale === 'object') watch(options.locale, setLocale)
  function replace(documents?: FormDocuments, beforeReplace?: () => void) {
    const next =
      documents && createFormDocument(documents, { ...options, locale })
    try {
      beforeReplace?.()
    } catch (error) {
      next?.dispose()
      throw error
    }
    document.value?.dispose()
    document.value = next && shallowReactive(next)
  }

  function apply(documents: FormDocuments) {
    const current = document.value
    if (
      current &&
      hasSameFormDocumentDefinition(current.exportDocuments(), documents)
    ) {
      const { conflicts } = current.replaceData(documents.data)
      triggerRef(document)
      return conflicts
    }
    replace(documents)
  }

  function applyTranslations(documents: FormDocuments) {
    const current = document.value
    replace(
      current
        ? { ...documents, data: current.exportDocuments().data }
        : documents,
    )
  }

  return {
    applyTranslations,
    document,
    setLocale,
    apply,
    replace,
    clear: () => replace(),
  }
}
