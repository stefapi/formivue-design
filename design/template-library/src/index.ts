import { defineComponent, h, type PropType } from 'vue'
import { Dialog } from '@formivue-design/vue-ui'
import type { ProjectTemplate } from '@formivue-design/templates'

// Navigation and storage belong to the host. A link also lets users open
// a sample without closing the project they are currently editing.
export const TemplateLibrary = defineComponent({
  name: 'TemplateLibrary',
  props: {
    templates: {
      type: Array as PropType<readonly ProjectTemplate[]>,
      required: true,
    },
    href: {
      type: Function as PropType<(template: ProjectTemplate) => string>,
      required: true,
    },
    title: { type: String, default: 'Templates' },
    description: {
      type: String,
      default: 'Open a sample project in a new tab.',
    },
  },
  setup(props) {
    return () =>
      h(
        Dialog,
        {
          title: props.title,
          description: props.description,
          width: 780,
          class: 'max-h-[85vh] overflow-auto',
        },
        {
          trigger: () =>
            h(
              'button',
              {
                type: 'button',
                class:
                  'rounded border px-2 py-1 text-xs font-medium hover:bg-muted',
              },
              props.title,
            ),
          default: () =>
            h(
              'ul',
              { class: 'grid gap-3 md:grid-cols-3' },
              props.templates.map((template) =>
                h('li', { key: template.id }, [
                  h(
                    'a',
                    {
                      href: props.href(template),
                      target: '_blank',
                      rel: 'noopener',
                      class:
                        'flex h-full flex-col gap-3 rounded-lg border p-4 text-sm hover:border-primary focus-visible:ring-2',
                    },
                    [
                      h('strong', { class: 'flex justify-between gap-2' }, [
                        template.title,
                        h('span', { 'aria-hidden': true }, '↗'),
                      ]),
                      h(
                        'dl',
                        { class: 'rounded-md bg-muted p-3 text-xs' },
                        Object.values(template.schema.properties).flatMap(
                          (field) => [
                            h(
                              'dt',
                              { class: 'text-muted-foreground' },
                              String(field.title),
                            ),
                            h(
                              'dd',
                              { class: 'mb-2 font-medium last:mb-0' },
                              String(field.default),
                            ),
                          ],
                        ),
                      ),
                      h(
                        'p',
                        { class: 'text-xs leading-relaxed' },
                        template.description,
                      ),
                    ],
                  ),
                ]),
              ),
            ),
        },
      )
  },
})
