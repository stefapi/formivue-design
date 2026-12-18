import { defineComponent, h, ref, watch, type PropType } from 'vue'
import {
  restoreWorkflow,
  type WorkflowDocument,
  type WorkflowSnapshot,
} from '@formivue/workflow'
import { translate } from './labels'

export interface WorkflowSimulationStore {
  list(): string[]
  read(name: string): string | null
  write(name: string, value: string): void
  remove(name: string): void
}
interface SavedSimulation {
  snapshot: WorkflowSnapshot
  input: string
  comment: string
}
export const SavedInstances = defineComponent({
  props: {
    resumeOnly: Boolean,
    store: {
      type: Object as PropType<WorkflowSimulationStore>,
      required: true,
    },
    document: { type: Object as PropType<WorkflowDocument>, required: true },
    capture: {
      type: Function as PropType<() => SavedSimulation>,
      required: true,
    },
    resume: {
      type: Function as PropType<
        (
          instance: ReturnType<typeof restoreWorkflow>,
          input: string,
          comment: string,
        ) => void
      >,
      required: true,
    },
    locale: String,
  },
  setup(props, { expose }) {
    const names = ref<string[]>([])
    const name = ref(''),
      selected = ref('')
    const error = ref<'storageError' | 'invalidSave' | 'conflict'>()
    const notice = ref<'saved' | 'autosaved' | 'resumed' | 'deleted'>()
    let active: { name: string; source: string } | undefined
    function refresh() {
      names.value = props.store.list().sort()
    }
    function attempt(action: () => void) {
      error.value = undefined
      notice.value = undefined
      try {
        action()
      } catch {
        error.value = 'storageError'
      }
    }
    watch(
      [() => props.store, () => props.document],
      () => {
        name.value = selected.value = ''
        active = undefined
        attempt(refresh)
      },
      { immediate: true, deep: true },
    )
    function automaticName() {
      const base = props.document.name + ' · ' + new Date().toISOString()
      const existing = new Set(props.store.list())
      let key = base
      for (let n = 2; existing.has(key); n++) key = base + ' (' + n + ')'
      return key
    }
    function save(automatic = false) {
      // Editing the name for a copy does not switch the active instance.
      const key = automatic && active ? active.name : name.value.trim()
      if (!key) return
      const previous = props.store.read(key)
      const original = active?.name === key ? active.source : null
      if (previous !== original) {
        error.value = 'conflict'
        refresh()
        return
      }
      const source = JSON.stringify(props.capture())
      props.store.write(key, source)
      active = { name: key, source }
      selected.value = key
      if (!automatic || !name.value.trim()) name.value = key
      refresh()
      notice.value = automatic ? 'autosaved' : 'saved'
    }
    expose({
      autosave() {
        attempt(() => {
          if (!active && !name.value.trim()) name.value = automaticName()
          save(true)
        })
      },
    })
    function resume() {
      const key = selected.value
      const source = props.store.read(key)
      try {
        const data = JSON.parse(source)
        if (typeof data?.input !== 'string' || typeof data.comment !== 'string')
          throw new Error()
        const restored = restoreWorkflow(data.snapshot, props.document)
        props.resume(restored, data.input, data.comment)
      } catch {
        error.value = 'invalidSave'
        return
      }
      active = { name: key, source }
      name.value = key
      notice.value = 'resumed'
    }
    return () => {
      const t = translate(props.locale)
      if (
        props.resumeOnly &&
        !names.value.length &&
        !error.value &&
        !notice.value
      )
        return null
      return h('fieldset', { class: 'fv-wf-saves' }, [
        h('legend', t('instances')),
        h('p', t('storageHint')),
        !props.resumeOnly &&
          h('div', { class: 'fv-wf-row' }, [
            h('label', [
              t('instanceName'),
              h('input', {
                value: name.value,
                onInput: (event: Event) => {
                  name.value = (event.target as HTMLInputElement).value
                  notice.value = undefined
                },
              }),
            ]),
            h(
              'button',
              {
                type: 'button',
                disabled: !name.value.trim(),
                onClick: () => attempt(save),
              },
              t('save'),
            ),
          ]),
        names.value.length > 0 &&
          h('div', { class: 'fv-wf-row' }, [
            h('label', [
              t('selectInstance'),
              h(
                'select',
                {
                  value: selected.value,
                  onChange: (event: Event) => {
                    selected.value = (event.target as HTMLSelectElement).value
                    notice.value = undefined
                  },
                },
                [
                  h('option', { value: '' }, '—'),
                  ...names.value.map((key) => h('option', { value: key }, key)),
                ],
              ),
            ]),
            h(
              'button',
              {
                type: 'button',
                disabled: !selected.value,
                onClick: () => attempt(resume),
              },
              t('resume'),
            ),
            h(
              'button',
              {
                type: 'button',
                disabled: !selected.value,
                onClick: () => {
                  if (window.confirm(t('confirmDelete') + ' ' + selected.value))
                    attempt(() => {
                      props.store.remove(selected.value)
                      if (active?.name === selected.value) active = undefined
                      selected.value = ''
                      refresh()
                      notice.value = 'deleted'
                    })
                },
              },
              t('deleteSave'),
            ),
          ]),
        error.value && h('p', { role: 'alert' }, t(error.value)),
        notice.value &&
          h(
            'p',
            { 'aria-live': 'polite' },
            notice.value === 'autosaved'
              ? t('autosaved') + ' · ' + active.name
              : t(notice.value),
          ),
      ])
    }
  },
})
