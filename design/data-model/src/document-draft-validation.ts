import {
  createStructureSource,
  parseStructureJson,
} from '@formivue-design/structure-editor'
import { computed, type Ref } from 'vue'
import {
  compileFormDocuments,
  type CompileFormDocumentOptions,
  type FormDocumentJson,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import {
  compileDataValidator,
  DocumentValidationError,
  isJsonObject,
  type JsonObject,
} from '@formivue/json-schema'

function parsed<T>(read: () => T) {
  try {
    return { value: read(), error: undefined }
  } catch (error) {
    return { value: undefined, error }
  }
}

export function readObject<T>(
  source: string,
  path: string,
  locale?: string,
): T {
  const candidate = parseStructureJson(source, { locale })
  if (isJsonObject(candidate)) return candidate as T
  throw new DocumentValidationError([
    { path, code: 'invalid_json_object', message: 'Expected a JSON object' },
  ])
}

export function useDocumentDraftValidation(
  files: Readonly<Ref<FormDocumentJson | undefined>>,
  options: () => CompileFormDocumentOptions,
  locale: () => string | undefined,
  variant: () => string,
) {
  const schemaSource = computed(() => files.value?.dataSchema)
  const uiSource = computed(() => files.value?.ui)
  const dataSource = computed(() => files.value?.data)
  const sources = new Map<
    string,
    ReturnType<typeof createStructureSource<FormDocuments['dataSchema']>>
  >()
  const schemaSync = computed(() => {
    const key = variant()
    let sync = sources.get(key)
    if (!sync) {
      sync = createStructureSource<FormDocuments['dataSchema']>()
      sources.set(key, sync)
    }
    return sync
  })
  const schema = computed(() =>
    schemaSync.value.read(schemaSource.value ?? '', (text) =>
      readObject<FormDocuments['dataSchema']>(text, '/dataSchema', locale()),
    ),
  )
  const ui = computed(() =>
    parsed(() =>
      readObject<FormDocuments['ui']>(uiSource.value, '/ui', locale()),
    ),
  )
  const data = computed(() =>
    parsed(() => readObject<JsonObject>(dataSource.value, '/data', locale())),
  )
  const validation = computed(() =>
    schema.value.value
      ? parsed(() =>
          compileDataValidator(schema.value.value, {
            ...options().schemaValidation,
            includeValidationDetails: true,
          }),
        )
      : { error: schema.value.error, value: undefined },
  )
  const compiled = computed(() =>
    ui.value.value && validation.value.value
      ? parsed(() =>
          compileFormDocuments(
            { ui: ui.value.value, dataSchema: schema.value.value },
            options(),
          ),
        )
      : { value: undefined, error: ui.value.error },
  )
  const dataIssues = computed(() => {
    if (data.value.error) return data.value.error
    const candidate = data.value.value
    try {
      const issues = validation.value.value?.(candidate) ?? []
      if (!issues.length && compiled.value.value)
        issues.push(...compiled.value.value.validateBindings(candidate))
      return issues.length ? new DocumentValidationError(issues) : undefined
    } catch (cause) {
      return cause
    }
  })
  const blocked = computed(() => !compiled.value.value || !!dataIssues.value)
  return {
    schemaSource,
    ui,
    schemaSync,
    schema,
    data,
    validation,
    compiled,
    dataIssues,
    blocked,
  }
}
