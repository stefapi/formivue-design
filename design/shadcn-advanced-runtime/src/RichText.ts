import {
  computed,
  defineComponent,
  shallowRef,
  ref,
  watch,
  type Component,
  type PropType,
  h,
  onMounted,
  onBeforeUnmount,
} from 'vue'
import { connect, mapProps, useField } from '@formivue/vue'
import type { Field } from '@formivue/core'
import { labelFromField } from './fields'
import type { RichTextTool } from './rich-toolbar'
import { richContent } from './rich-html'

const labels = {
  en: {
    name: 'Rich text',
    hint: 'Enter text…',
    required: 'Enter some text',
    limit: 'Character limit exceeded',
    unavailable: 'Editor unavailable',
  },
  fr: {
    name: 'Texte riche',
    hint: 'Saisissez du texte…',
    required: 'Saisissez du texte',
    limit: 'Limite de caractères dépassée',
    unavailable: 'Éditeur indisponible',
  },
  es: {
    name: 'Texto enriquecido',
    hint: 'Escriba texto…',
    required: 'Escriba texto',
    limit: 'Límite de caracteres superado',
    unavailable: 'Editor no disponible',
  },
}
const styles =
  'break-words [&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:ps-5 [&_p+p]:mt-2 [&_a]:underline [&_blockquote]:border-s-2 [&_blockquote]:ps-3 [&_h2]:text-xl [&_h3]:text-lg [&_:is(h2,h3)]:font-semibold [&_pre]:whitespace-pre-wrap [&_code]:bg-muted'
export function createRichText(loadEditor?: () => Promise<Component>) {
  const Control = defineComponent({
    name: 'RichText',
    inheritAttrs: false,
    props: {
      value: String,
      placeholder: String,
      minHeight: { type: Number, default: 140 },
      toolbar: { type: Boolean, default: true },
      toolbarItems: Array as PropType<RichTextTool[]>,
      showCount: Boolean,
      maxLength: Number,
      locale: { type: String, default: 'en' },
      disabled: Boolean,
      readOnly: Boolean,
      readPretty: Boolean,
      canvasPreview: Boolean,
    },
    emits: ['change', 'focus', 'blur'],
    setup(props, { attrs, emit }) {
      const field = useField<Field>()
      const language = computed(() =>
        props.locale?.startsWith('fr')
          ? 'fr'
          : props.locale?.startsWith('es')
            ? 'es'
            : 'en',
      )
      const locked = computed(
        () =>
          props.disabled ||
          props.readOnly ||
          props.readPretty ||
          props.canvasPreview,
      )
      const editor = shallowRef<Component>()
      const failed = ref(!loadEditor)
      onMounted(() => {
        if (!loadEditor) return
        watch(
          locked,
          async (inactive) => {
            if (inactive || editor.value) return
            failed.value = false
            try {
              editor.value = await loadEditor()
            } catch {
              failed.value = true
            }
          },
          { immediate: true },
        )
      })
      const content = computed(() => richContent(props.value))
      const count = computed(() => Array.from(content.value.text).length)
      const check = (value: unknown) => {
        const { html, text } = richContent(value)
        if (field.value?.required && !html)
          return labels[language.value].required
        return props.maxLength > 0 && Array.from(text).length > props.maxLength
          ? labels[language.value].limit
          : ''
      }
      onMounted(() => {
        const target = field.value
        if (props.canvasPreview || !target?.setValidator) return
        const existing = target.validator
        target.setValidator([
          ...(Array.isArray(existing) ? existing : existing ? [existing] : []),
          check,
        ])
      })
      onBeforeUnmount(() => {
        const target = field.value
        if (
          Array.isArray(target?.validator) &&
          target.validator.includes(check)
        )
          target.setValidator(target.validator.filter((rule) => rule !== check))
      })
      return () => {
        const { name, hint, unavailable } = labels[language.value]
        const label = String(attrs['aria-label'] || name)
        const placeholder = props.placeholder ?? hint
        const minHeight =
          Math.min(800, Math.max(60, props.minHeight || 140)) + 'px'
        const html = content.value.html
        return h(
          'div',
          {
            ...attrs,
            class: [
              styles,
              attrs.class,
              !props.readPretty &&
                'rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring',
            ],
            'aria-disabled': props.disabled,
          },
          [
            failed.value &&
              !locked.value &&
              h('span', { role: 'alert' }, unavailable),
            locked.value || !editor.value
              ? h('div', {
                  class: !props.readPretty && 'p-3',
                  style: props.readPretty ? undefined : { minHeight },
                  onClick: (e: MouseEvent) => {
                    if (
                      (props.canvasPreview || props.disabled) &&
                      (e.target as Element).closest('a')
                    )
                      e.preventDefault()
                  },
                  ...(html
                    ? { innerHTML: html }
                    : { textContent: props.readPretty ? '' : placeholder }),
                })
              : h(editor.value, {
                  html,
                  placeholder,
                  minHeight,
                  label,
                  language: language.value,
                  toolbar: props.toolbar,
                  toolbarItems: props.toolbarItems,
                  onChange: (value: string) => emit('change', value),
                  onFocus: (e: FocusEvent) => emit('focus', e),
                  onBlur: (e: FocusEvent) => emit('blur', e),
                }),
            props.showCount &&
              !props.readPretty &&
              h(
                'div',
                {
                  class: [
                    'px-3 pb-2 text-right text-xs',
                    props.maxLength > 0 && count.value > props.maxLength
                      ? 'text-destructive'
                      : 'text-muted-foreground',
                  ],
                },
                props.maxLength > 0
                  ? count.value + ' / ' + props.maxLength
                  : String(count.value),
              ),
          ],
        )
      }
    },
  })
  return connect(
    Control,
    labelFromField,
    mapProps((_, field) => ({ readPretty: field.pattern === 'readPretty' })),
  )
}

export const RichText = createRichText()
