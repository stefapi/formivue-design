import type { ISchema } from '@formivue/vue'
import type { IDesignerMiniLocales, TreeNode } from '@formivue-design/core'

export type SettingsProfile = 'business' | 'advanced' | 'developer'

export interface SettingsSection {
  id: string
  title: string | IDesignerMiniLocales
  match?: (node: TreeNode) => boolean
  /** Existing settings paths moved into this section, in display order. */
  paths?: readonly string[]
  /** Additional settings, keyed by their path in node.props. */
  properties?: Record<string, ISchema>
  defaultExpand?: boolean
}

const categories = [
  'general',
  'actions',
  'data',
  'appearance',
  'validation',
  'conditions',
] as const
type Category = (typeof categories)[number]
const names = (list: string) => new Set(list.split(/\s+/))
// Preserve the options editor for third-party fields and imported option lists.
const withoutOptions = names(
  'Input Input.TextArea Password NumberPicker Slider Rate Switch DatePicker DatePicker.RangePicker TimePicker TimePicker.RangePicker Upload Upload.Dragger MediaUpload Address ArrayTable ArrayCards FormGrid FormGrid.GridColumn InputOTP Signature RichText ColorPicker RangeSlider MultiDatePicker',
)
const validation = names(
  'min max minLength maxLength maxCount maxSize maxTags maxDates minDistance step accept required pattern validationText disabledDates',
)
const data = names(
  'options dataSource rows columns rowKey fields events steps sourcePath goalPath goal current amount content defaultValue initialDate presets marks prefixes autocomplete provider connector remote debounce minChars maxResults action method headers data withCredentials lazy workflow datePeriod countRows categoryOrder aggregation series filters',
)
const appearance = names(
  'variant layout toolbar minColumns maxColumns breakpoints colWrap gridSpan size labelWidth labelAlign align width height direction vertical circular bordered color palette format currency precision locale useGrouping prefix suffix listType gallery crop aspectRatio theme nodePadding unit alpha placement shape orientation fitToData curve valueFormat decimalPlaces colorScale autoSize',
)
const conditions = names(
  'branches next onSubmit disabled readOnly hidden visible',
)

const business = names(
  'title description required default enum placeholder help content text label options rows events steps allowClear showSearch multiple',
)
const developer = names(
  'name x-reactions x-decorator style component-style-group decorator-style-group connector action method headers data withCredentials onSubmit sourcePath goalPath',
)

// Filtering the editor schema leaves node.props intact, including hidden values.
function visible(profile: SettingsProfile, path: string, editor: ISchema) {
  if (profile === 'developer') return true
  const minimum = editor['x-settings-profile']
  if (minimum === 'business') return true
  if (minimum === 'advanced') return profile === 'advanced'
  if (minimum === 'developer') return false
  const key = path.replace(/^x-component-props\./, '')
  return profile === 'business' ? business.has(key) : !developer.has(key)
}

function category(path: string, editor: ISchema): Category {
  const explicit = editor['x-settings-category']
  if (categories.some((id) => id === explicit)) return explicit as Category
  if (path === 'x-actions') return 'actions'
  if (path === 'required' || path === 'x-validator') return 'validation'
  if (path === 'x-display' || path === 'x-pattern' || path === 'x-reactions')
    return 'conditions'
  if (path === 'default' || path === 'enum') return 'data'
  if (
    path === 'x-decorator' ||
    path === 'style' ||
    path === 'decorator-group' ||
    path.endsWith('-style-group')
  )
    return 'appearance'
  const key = path.replace(/^x-component-props\./, '')
  if (validation.has(key)) return 'validation'
  if (conditions.has(key)) return 'conditions'
  if ((key === 'rows' || key === 'columns') && editor.type === 'number')
    return 'appearance'
  if (data.has(key) || key.startsWith('footer') || key.endsWith('Key'))
    return 'data'
  if (
    appearance.has(key) ||
    /^show[A-Z]|(?:Color|Radius|Gap|Size|Width|Height)$/.test(key)
  )
    return 'appearance'
  return 'general'
}

function childrenOf(schema?: ISchema): Record<string, ISchema> {
  const properties = schema?.properties
  return properties && typeof properties === 'object' ? properties : {}
}

/** Project the material's schema for the settings panel only. Void sections
 * contribute an address for the UI, never a segment in the submitted data. */
export function groupSettings(
  node: TreeNode,
  schema: ISchema,
  modules: readonly SettingsSection[] = [],
  profile: SettingsProfile = 'developer',
): ISchema {
  if (!schema.properties || typeof schema.properties !== 'object') return schema
  const original = childrenOf(schema)
  if (
    !original['field-group'] &&
    node.componentName !== 'Form' &&
    !modules.length
  )
    return profile === 'developer'
      ? schema
      : {
          ...schema,
          properties: Object.fromEntries(
            Object.entries(original).filter(([path, editor]) =>
              visible(profile, path, editor),
            ),
          ),
        }
  const editors = new Map<string, ISchema>()
  for (const [key, setting] of Object.entries(original)) {
    if (!setting) continue
    if (key === 'field-group' && setting['x-component'] === 'CollapseItem') {
      for (const [path, editor] of Object.entries(childrenOf(setting))) {
        if (
          path === 'enum' &&
          (withoutOptions.has(node.props['x-component']) ||
            node.props.type === 'object') &&
          node.props.enum == null
        )
          continue
        if (editor) editors.set(path, editor)
      }
    } else if (
      key === 'component-group' &&
      setting['x-component'] === 'CollapseItem' &&
      typeof setting.properties?.['x-component-props']?.properties === 'object'
    ) {
      for (const [name, editor] of Object.entries(
        childrenOf(childrenOf(setting)['x-component-props']),
      )) {
        if (editor) editors.set('x-component-props.' + name, editor)
      }
    } else editors.set(key, setting)
  }
  const properties: Record<string, ISchema> = {}
  function add(
    id: string,
    title: SettingsSection['title'],
    items: Record<string, ISchema>,
    defaultExpand = true,
  ) {
    for (const [path, editor] of Object.entries(items)) {
      if (!visible(profile, path, editor)) delete items[path]
    }
    if (!Object.keys(items).length) return
    properties['settings-' + id] = {
      type: 'void',
      'x-component': 'CollapseItem',
      'x-component-props': {
        sectionId: id,
        sectionTitle: title,
        defaultExpand,
      },
      properties: items,
    }
  }
  const claimed = new Set(editors.keys())
  const extra = modules.map((section) => {
    if (
      !/^[a-zA-Z][\w-]*$/.test(section.id) ||
      categories.some((id) => id === section.id)
    )
      throw new Error('Invalid settings section ' + section.id)
    const items: Record<string, ISchema> = {}
    for (const path of section.paths ?? []) {
      if (!editors.has(path)) continue
      items[path] = editors.get(path)!
      editors.delete(path)
    }
    for (const [path, editor] of Object.entries(section.properties ?? {})) {
      if (claimed.has(path)) throw new Error('Duplicate setting ' + path)
      claimed.add(path)
      items[path] = editor
    }
    return { section, items }
  })
  const groups = new Map<Category, Record<string, ISchema>>()
  for (const [path, editor] of editors) {
    const id = category(path, editor)
    if (!groups.has(id)) groups.set(id, {})
    groups.get(id)![path] = editor
  }
  for (const id of categories) {
    const items = groups.get(id)
    if (items) add(id, 'SettingComponents.SettingsForm.' + id, items)
  }
  for (const { section, items } of extra) {
    if (properties['settings-' + section.id])
      throw new Error('Duplicate settings section ' + section.id)
    add(section.id, section.title, items, section.defaultExpand)
  }
  return { ...schema, properties }
}
