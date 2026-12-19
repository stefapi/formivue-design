import { computed, h, nextTick, ref, watch, type Ref } from 'vue'
import {
  actions,
  placement,
  type Location,
  type Placement,
  type TreeCommand,
  type TreeResult,
} from './actions'

const labels = {
  en: {
    menu: 'Actions',
    duplicate: 'Duplicate',
    up: 'Move up',
    down: 'Move down',
    indent: 'Move inside previous row',
    outdent: 'Move out',
    remove: 'Remove',
    move: 'Move to…',
    before: 'Place before',
    after: 'Place after',
    inside: 'Place inside',
    cancel: 'Cancel move',
    choose: 'Choose a destination and press Enter. Escape cancels.',
    blocked: 'Action unavailable',
    done: 'Done',
    help: 'Shift+F10 for actions, Alt+arrows to move, Ctrl+D to duplicate.',
  },
  fr: {
    menu: 'Actions',
    duplicate: 'Dupliquer',
    up: 'Monter',
    down: 'Descendre',
    indent: 'Placer dans la ligne précédente',
    outdent: 'Remonter d’un niveau',
    remove: 'Supprimer',
    move: 'Déplacer vers…',
    before: 'Placer avant',
    after: 'Placer après',
    inside: 'Placer à l’intérieur',
    cancel: 'Annuler le déplacement',
    choose:
      'Choisissez une destination et appuyez sur Entrée. Échap pour annuler.',
    blocked: 'Action indisponible',
    done: 'Effectué',
    help: 'Maj+F10 pour les actions, Alt+flèches pour déplacer, Ctrl+D pour dupliquer.',
  },
  es: {
    menu: 'Acciones',
    duplicate: 'Duplicar',
    up: 'Subir',
    down: 'Bajar',
    indent: 'Mover a la fila anterior',
    outdent: 'Subir un nivel',
    remove: 'Eliminar',
    move: 'Mover a…',
    before: 'Colocar antes',
    after: 'Colocar después',
    inside: 'Colocar dentro',
    cancel: 'Cancelar traslado',
    choose: 'Elija un destino y pulse Intro. Escape para cancelar.',
    blocked: 'Acción no disponible',
    done: 'Listo',
    help: 'Mayús+F10 para acciones, Alt+flechas para mover, Ctrl+D para duplicar.',
  },
}
type Action = keyof ReturnType<typeof actions> | Placement | 'move' | 'cancel'
interface Option {
  key: Action
  command?: TreeCommand
}
const shortcuts = {
  duplicate: 'Ctrl+D',
  up: 'Alt+↑',
  down: 'Alt+↓',
  indent: 'Alt+→',
  outdent: 'Alt+←',
}
interface Settings {
  locale: string
  readOnly: boolean
  dispatch?: (command: TreeCommand) => TreeResult
}
export function useInteractions(
  props: Settings,
  tree: Ref<HTMLElement | undefined>,
  find: (id: string) => Location | undefined,
  select: (id: string, focus?: boolean) => void,
  restore: () => void,
  complete: (id: string) => void,
  report: (command: TreeCommand, result: TreeResult) => void,
) {
  const t = computed(() =>
    props.locale.startsWith('fr')
      ? labels.fr
      : props.locale.startsWith('es')
        ? labels.es
        : labels.en,
  )
  const enabled = computed(() => !!props.dispatch && !props.readOnly)
  const menu = ref<HTMLElement>()
  const popup = ref<{ id: string; top: number; left: number }>()
  const moving = ref('')
  const dragging = ref('')
  const marker = ref<{ id: string; where: Placement }>()
  const message = ref('')
  function dragEnd() {
    dragging.value = ''
    marker.value = undefined
  }
  function reset() {
    popup.value = undefined
    moving.value = ''
    message.value = ''
    dragEnd()
  }
  watch(enabled, reset)
  function cancel() {
    const id = moving.value
    reset()
    if (id && find(id)) select(id)
    else restore()
  }
  function run(command?: TreeCommand) {
    reset()
    if (!enabled.value || !command || !props.dispatch) {
      message.value = t.value.blocked
      restore()
      return
    }
    const result = props.dispatch(command)
    report(command, result)
    if (result.status === 'rejected') {
      message.value = t.value.blocked
      restore()
      return
    }
    message.value = t.value.done
    complete(result.id)
  }
  function options(entry: Location): Option[] {
    if (moving.value) {
      const source = find(moving.value)
      const list: Option[] = []
      if (source)
        for (const key of ['inside', 'before', 'after'] as const) {
          const command = placement(source, entry, key)
          if (command) list.push({ key, command })
        }
      return [...list, { key: 'cancel' }]
    }
    const commands = actions(entry)
    const list: Option[] = []
    for (const key of ['duplicate', 'up', 'down', 'indent', 'outdent'] as const)
      if (commands[key]) list.push({ key, command: commands[key] })
    if (entry.node.capabilities.includes('move')) list.push({ key: 'move' })
    if (commands.remove) list.push({ key: 'remove', command: commands.remove })
    return list
  }
  function available(entry: Location) {
    return (
      enabled.value &&
      (!!moving.value ||
        entry.node.capabilities.some((c) =>
          ['duplicate', 'move', 'reorder', 'remove'].includes(c),
        ))
    )
  }
  function open(entry: Location, event: MouseEvent | KeyboardEvent) {
    if (!available(entry) || !options(entry).length) return
    event.preventDefault()
    event.stopPropagation()
    const row = (event.currentTarget as HTMLElement).closest('[role=treeitem]')!
    const rect = row.getBoundingClientRect()
    const host = tree.value!.parentElement!.getBoundingClientRect()
    const id = entry.node.id
    select(id, false)
    popup.value = {
      id,
      top: rect.bottom - host.top,
      left:
        (event instanceof MouseEvent && event.clientX
          ? event.clientX
          : rect.right - 220) - host.left,
    }
    nextTick(() => {
      const el = menu.value
      if (!el || !popup.value) return
      popup.value.left = Math.max(
        0,
        Math.min(popup.value.left, host.width - el.offsetWidth - 4),
      )
      if (
        rect.bottom + el.offsetHeight > window.innerHeight &&
        rect.top >= el.offsetHeight
      )
        popup.value.top = rect.top - host.top - el.offsetHeight
      el.querySelector('button')?.focus()
    })
  }
  function key(event: KeyboardEvent, entry: Location) {
    if (!enabled.value || event.isComposing) return false
    if (
      event.key === 'ContextMenu' ||
      (event.shiftKey && event.key === 'F10') ||
      (moving.value && event.key === 'Enter')
    ) {
      open(entry, event)
      return event.defaultPrevented
    }
    const direction = event.altKey
      ? (
          {
            ArrowUp: 'up',
            ArrowDown: 'down',
            ArrowLeft: 'outdent',
            ArrowRight: 'indent',
          } as const
        )[event.key as 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight']
      : undefined
    const copy =
      (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd'
    if (moving.value && event.key === 'Escape') cancel()
    else if (!moving.value && (direction || copy) && available(entry))
      run(actions(entry)[direction || 'duplicate'])
    else return false
    event.preventDefault()
    event.stopPropagation()
    return true
  }
  function renderMenu() {
    const state = popup.value
    const entry = state && find(state.id)
    if (!enabled.value || !state || !entry) return
    return h(
      'div',
      {
        ref: menu,
        role: 'menu',
        class: 'fv-structure-menu',
        'aria-label': t.value.menu,
        style: { top: state.top + 'px', left: state.left + 'px' },
        onFocusout: (e: FocusEvent) => {
          if (!menu.value?.contains(e.relatedTarget as Node | null))
            popup.value = undefined
        },
        onKeydown: (event: KeyboardEvent) => {
          const buttons = Array.from(menu.value!.querySelectorAll('button'))
          const i = buttons.indexOf(event.target as HTMLButtonElement)
          switch (event.key) {
            case 'Escape':
              popup.value = undefined
              restore()
              break
            case 'Home':
              buttons[0].focus()
              break
            case 'End':
              buttons[buttons.length - 1].focus()
              break
            case 'ArrowDown':
              buttons[(i + 1) % buttons.length].focus()
              break
            case 'ArrowUp':
              buttons[(i + buttons.length - 1) % buttons.length].focus()
              break
            default:
              return
          }
          event.stopPropagation()
          event.preventDefault()
        },
      },
      options(entry).map(({ key, command }) =>
        h(
          'button',
          {
            role: 'menuitem',
            tabindex: -1,
            type: 'button',
            key,
            'data-action': key,
            onClick: () => {
              popup.value = undefined
              if (key === 'move') {
                moving.value = state.id
                restore()
              } else if (key === 'cancel') cancel()
              else run(command)
            },
          },
          [
            t.value[key],
            key in shortcuts
              ? h('kbd', shortcuts[key as keyof typeof shortcuts])
              : null,
          ],
        ),
      ),
    )
  }
  function resolveDrop(event: DragEvent, entry: Location) {
    if (!enabled.value || !dragging.value) return
    const source = find(dragging.value)
    if (!source) return
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const y = rect.height ? (event.clientY - rect.top) / rect.height : 0.5
    const where: Placement =
      entry.node.capabilities.includes('add') && y > 0.25 && y < 0.75
        ? 'inside'
        : y < 0.5
          ? 'before'
          : 'after'
    const command = placement(source, entry, where)
    if (command) return { where, command }
  }
  function bindings(entry: Location) {
    if (!enabled.value) return {}
    const { id, capabilities } = entry.node
    const draggable =
      !moving.value &&
      (capabilities.includes('move') || capabilities.includes('reorder'))
    return {
      draggable,
      'aria-haspopup': available(entry) ? 'menu' : undefined,
      'data-drop': marker.value?.id === id ? marker.value.where : undefined,
      'data-moving': moving.value === id || dragging.value === id || undefined,
      onContextmenu: (event: MouseEvent) => open(entry, event),
      onDragstart: (e: DragEvent) => {
        if (!draggable) {
          e.preventDefault()
          return
        }
        e.stopPropagation()
        dragging.value = id
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('application/x-formivue-structure', id)
        }
      },
      onDragend: dragEnd,
      onDragleave: () => {
        if (marker.value?.id === id) marker.value = undefined
      },
      onDragover: (e: DragEvent) => {
        if (!dragging.value) return
        e.stopPropagation()
        const drop = resolveDrop(e, entry)
        marker.value = drop ? { id, where: drop.where } : undefined
        if (drop) e.preventDefault()
        if (e.dataTransfer) e.dataTransfer.dropEffect = drop ? 'move' : 'none'
      },
      onDrop: (e: DragEvent) => {
        if (!dragging.value) return
        e.preventDefault()
        e.stopPropagation()
        run(resolveDrop(e, entry)?.command)
      },
    }
  }
  function trigger(entry: Location, text: string) {
    if (!available(entry)) return
    return h(
      'button',
      {
        class: 'fv-structure-more',
        type: 'button',
        tabindex: -1,
        'aria-haspopup': 'menu',
        'aria-label': t.value.menu + ' · ' + text,
        'aria-expanded': popup.value?.id === entry.node.id,
        onClick: (e: MouseEvent) => open(entry, e),
      },
      '⋯',
    )
  }
  return {
    bindings,
    key,
    trigger,
    renderMenu,
    reset,
    help: computed(() => (enabled.value ? t.value.help : '')),
    status: computed(() => (moving.value ? t.value.choose : message.value)),
  }
}
