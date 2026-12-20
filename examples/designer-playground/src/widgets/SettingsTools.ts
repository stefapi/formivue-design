import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'
import { message } from '../../../shared/language'
import { normalize } from './palette-search'

const icon = (d: string) =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: 16,
      height: 16,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': true,
    },
    [h('path', { d })],
  )

const header = ':scope > .dn-collapse-item-header'
const group = '.dn-collapse-item'
type Match = { title: string; path: string; row: HTMLElement }

function* sections(row: HTMLElement) {
  for (
    let section = row.closest(group);
    section;
    section = section.parentElement?.closest(group) ?? null
  ) {
    yield section
  }
}

// Read the localized labels already rendered by the active settings profile.
// Collapsed groups keep their controls mounted, including extension settings.
function findSettings(panel: HTMLElement, query: string) {
  const words = normalize(query).split(' ')
  const matches: Match[] = []
  for (const label of panel.querySelectorAll<HTMLElement>(
    '[data-slot="form-item-label"],[data-style-label]',
  )) {
    const row = label.closest<HTMLElement>(
      '[data-slot="form-item"],[data-style-detail]',
    )
    const title = label.textContent?.trim()
    if (!row || !title) continue
    const names: string[] = []
    for (const section of sections(row)) {
      const heading = section.querySelector(header)
      const name = (
        heading?.querySelector('[data-appearance-title]') ?? heading
      )?.textContent?.trim()
      if (name) names.unshift(name)
    }
    const path = names.join(' › ')
    const index = normalize(path + ' ' + title)
    if (words.every((word) => index.includes(word)))
      matches.push({ title, path, row })
  }
  return matches
}

export const SettingsTools = defineComponent({
  name: 'SettingsTools',
  setup() {
    const tools = ref<HTMLElement>()
    const input = ref<HTMLInputElement>()
    const results = shallowRef<Match[]>([])
    const query = ref('')
    const clear = () => {
      query.value = ''
      results.value = []
    }
    const panel = () => tools.value!.closest<HTMLElement>('.dn-settings-panel')!
    async function jump({ row }: Match) {
      clear()
      if (!panel().contains(row)) return
      for (const section of sections(row)) {
        section
          .querySelector<HTMLButtonElement>(header + '[aria-expanded=false]')
          ?.click()
      }
      await nextTick()
      row
        .querySelector<HTMLElement>(
          'input:not([type=hidden],:disabled),textarea:not(:disabled),select:not(:disabled),button:not(:disabled),[tabindex="0"]',
        )
        ?.focus({ preventScroll: true })
      row.scrollIntoView?.({ block: 'center' })
    }
    function fold(expand: boolean) {
      const label = message(
        expand
          ? ['Expand sections', 'Déplier les rubriques', 'Expandir secciones']
          : [
              'Collapse sections',
              'Replier les rubriques',
              'Contraer secciones',
            ],
      )
      return h(
        'button',
        {
          type: 'button',
          title: label,
          'aria-label': label,
          onClick: () => {
            for (const toggle of panel().querySelectorAll<HTMLButtonElement>(
              `[data-settings-section] > button[aria-expanded="${!expand}"]`,
            ))
              toggle.click()
          },
        },
        [
          icon(
            expand ? 'M6 9l6-6 6 6M6 15l6 6 6-6' : 'M6 3l6 6 6-6M6 21l6-6 6 6',
          ),
        ],
      )
    }
    return () => {
      const placeholder = message([
        'Find a setting',
        'Chercher un réglage',
        'Buscar un ajuste',
      ])
      return h('div', { ref: tools, class: 'settings-tools' }, [
        h(
          'div',
          {
            class: 'settings-search',
            onFocusout: (e: FocusEvent) => {
              if (
                !(e.currentTarget as HTMLElement).contains(
                  e.relatedTarget as Node | null,
                )
              )
                clear()
            },
            onKeydown: (e: KeyboardEvent) => {
              if (
                ['ArrowDown', 'ArrowUp'].includes(e.key) &&
                results.value.length
              ) {
                e.preventDefault()
                e.stopPropagation()
                const items = Array.from(
                  (
                    e.currentTarget as HTMLElement
                  ).querySelectorAll<HTMLElement>('input,button'),
                )
                const index = items.indexOf(e.target as HTMLElement)
                items[
                  (index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) %
                    items.length
                ].focus()
              }
              if (e.key === 'Escape') {
                e.stopPropagation()
                clear()
                input.value?.focus()
              }
            },
          },
          [
            icon('M17 17l4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0'),
            h('input', {
              ref: input,
              type: 'search',
              value: query.value,
              placeholder,
              'aria-label': placeholder,
              onInput: (e: Event) => {
                query.value = (e.target as HTMLInputElement).value
                results.value = query.value.trim()
                  ? findSettings(panel(), query.value)
                  : []
              },
              onKeydown: (e: KeyboardEvent) => {
                if (
                  e.key === 'Enter' &&
                  !e.isComposing &&
                  results.value.length
                ) {
                  e.preventDefault()
                  jump(results.value[0])
                }
              },
            }),
            query.value.trim() &&
              h(
                'div',
                { class: 'settings-matches' },
                results.value.length
                  ? results.value.map((match) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          onMousedown: (e: MouseEvent) => e.preventDefault(),
                          onClick: () => jump(match),
                        },
                        [h('span', match.title), h('small', match.path)],
                      ),
                    )
                  : [
                      h(
                        'span',
                        { role: 'status' },
                        message([
                          'No matching settings',
                          'Aucun réglage trouvé',
                          'Sin resultados',
                        ]),
                      ),
                    ],
              ),
          ],
        ),
        fold(false),
        fold(true),
      ])
    }
  },
})
