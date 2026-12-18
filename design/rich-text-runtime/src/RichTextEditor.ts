import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import type { EditorProps } from '@tiptap/pm/view'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link,
  Unlink,
  Undo2,
  Redo2,
  RemoveFormatting,
} from '@lucide/vue'
import {
  richTextMessages as messages,
  richTextTools,
  type RichTextTool,
  richContent,
  allowedLink,
} from '@formivue-design/shadcn-advanced-runtime/rich-text'

export default defineComponent({
  name: 'RichTextEditor',
  props: {
    html: String,
    placeholder: String,
    label: String,
    minHeight: String,
    toolbar: Boolean,
    toolbarItems: Array as PropType<RichTextTool[]>,
    language: {
      type: String as PropType<keyof typeof messages>,
      required: true,
    },
  },
  emits: ['change', 'focus', 'blur'],
  setup(props, { emit }) {
    const host = ref<HTMLElement>()
    const revision = ref(0)
    const link = ref<string>()
    let editor: Editor
    const options = (): EditorProps => ({
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': props.label,
        'aria-placeholder': props.placeholder,
        style: 'min-height:' + props.minHeight,
        class: 'whitespace-pre-wrap p-3 outline-none',
      },
      transformPastedHTML: (html) => richContent(html).html,
    })
    let current = props.html
    function mountEditor() {
      editor = new Editor({
        element: host.value,
        content: props.html,
        injectCSS: false,
        extensions: [
          StarterKit.configure({
            heading: { levels: [2, 3] },
            horizontalRule: false,
            trailingNode: false,
            link: {
              openOnClick: false,
              autolink: false,
              linkOnPaste: false,
              isAllowedUri: allowedLink,
              HTMLAttributes: { target: null, rel: null },
            },
          }),
        ],
        editorProps: options(),
        onTransaction: () => revision.value++,
        onUpdate: ({ editor }) => {
          current = richContent(editor.getHTML()).html
          emit('change', current)
        },
        onFocus: ({ event }) => emit('focus', event),
        onBlur: ({ event }) => emit('blur', event),
      })
      revision.value++
    }
    onMounted(mountEditor)
    onBeforeUnmount(() => editor?.destroy())
    watch(
      () => props.html,
      (html) => {
        if (editor && current !== html) {
          link.value = undefined
          // A reset or external replacement must not leave the previous
          // document accessible through the editor's undo history.
          current = html
          editor.destroy()
          mountEditor()
        }
      },
    )
    watch(
      () => [props.label, props.placeholder, props.minHeight],
      () => editor?.setOptions({ editorProps: options() }),
    )
    const actions = {
      bold: [Bold, () => editor.chain().focus().toggleBold().run()],
      italic: [Italic, () => editor.chain().focus().toggleItalic().run()],
      underline: [
        Underline,
        () => editor.chain().focus().toggleUnderline().run(),
      ],
      strike: [
        Strikethrough,
        () => editor.chain().focus().toggleStrike().run(),
      ],
      h2: [
        Heading2,
        () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      ],
      h3: [
        Heading3,
        () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      ],
      bulletList: [List, () => editor.chain().focus().toggleBulletList().run()],
      orderedList: [
        ListOrdered,
        () => editor.chain().focus().toggleOrderedList().run(),
      ],
      blockquote: [
        Quote,
        () => editor.chain().focus().toggleBlockquote().run(),
      ],
      link: [
        Link,
        () => {
          link.value = editor.getAttributes('link').href || ''
        },
      ],
      unlink: [
        Unlink,
        () => editor.chain().focus().extendMarkRange('link').unsetLink().run(),
      ],
      clear: [
        RemoveFormatting,
        () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
      ],
      undo: [Undo2, () => editor.chain().focus().undo().run()],
      redo: [Redo2, () => editor.chain().focus().redo().run()],
    } as const
    const apply = () => {
      if (!link.value || !allowedLink(link.value)) return
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: link.value })
        .run()
      link.value = undefined
    }
    return () => {
      const t = messages[props.language]
      const tools = props.toolbar
        ? richTextTools.filter(
            (key) =>
              !Array.isArray(props.toolbarItems) ||
              props.toolbarItems.includes(key),
          )
        : []
      const active = (key: keyof typeof actions) =>
        key === 'h2' || key === 'h3'
          ? editor.isActive('heading', { level: key === 'h2' ? 2 : 3 })
          : editor.isActive(key)
      return h('div', [
        tools.length > 0 &&
          revision.value > 0 &&
          h(
            'div',
            {
              role: 'group',
              'aria-label': props.label,
              class: 'flex flex-wrap gap-1 border-b p-1',
            },
            tools.map((key) => {
              const [icon, run] = actions[key]
              const disabled =
                key === 'undo'
                  ? !editor.can().undo()
                  : key === 'redo'
                    ? !editor.can().redo()
                    : key === 'unlink'
                      ? !editor.isActive('link')
                      : key === 'link' &&
                        editor.state.selection.empty &&
                        !editor.isActive('link')
              return h(
                'button',
                {
                  key,
                  type: 'button',
                  disabled,
                  title: t[key],
                  'aria-label': t[key],
                  'aria-pressed': ['undo', 'redo', 'clear', 'unlink'].includes(
                    key,
                  )
                    ? undefined
                    : active(key),
                  class:
                    'rounded p-1.5 hover:bg-muted aria-pressed:bg-muted disabled:opacity-40',
                  onMousedown: (e: MouseEvent) => e.preventDefault(),
                  onClick: () => run(),
                },
                [h(icon, { class: 'size-4', 'aria-hidden': true })],
              )
            }),
          ),
        tools.includes('link') &&
          link.value !== undefined &&
          h('div', { class: 'flex gap-2 border-b p-2' }, [
            h('input', {
              type: 'url',
              'aria-label': t.link,
              placeholder: 'https://',
              value: link.value,
              class: 'min-w-0 flex-1 border px-2',
              onInput: (e: Event) =>
                (link.value = (e.target as HTMLInputElement).value.trim()),
              onKeydown: (e: KeyboardEvent) => {
                if (e.key === 'Escape') link.value = undefined
                if (e.key === 'Enter') {
                  e.preventDefault()
                  apply()
                }
              },
            }),
            h(
              'button',
              {
                type: 'button',
                disabled: !allowedLink(link.value),
                onClick: apply,
              },
              t.apply,
            ),
            h(
              'button',
              { type: 'button', onClick: () => (link.value = undefined) },
              t.cancel,
            ),
          ]),
        h('div', { class: 'relative' }, [
          !props.html &&
            h(
              'span',
              {
                'aria-hidden': true,
                class: 'pointer-events-none absolute p-3 text-muted-foreground',
              },
              props.placeholder,
            ),
          h('div', { ref: host }),
        ]),
      ])
    }
  },
})
