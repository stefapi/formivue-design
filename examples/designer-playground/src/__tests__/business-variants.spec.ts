import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('switches travel variants and unpublished drafts without replacing the base or prior saves', async () => {
  const url = location.href
  const key = 'formivue-document-project-business-demo-v8'
  const open = (legacy = '') => {
    history.replaceState(
      null,
      '',
      '?demo=business' + (legacy ? '&legacy=' + legacy : ''),
    )
    return mount(App, { attachTo: document.body })
  }
  let app = open('6')
  try {
    const previous = localStorage.getItem(
      'formivue-document-project-business-demo-v6',
    )
    expect(previous).toBeTruthy()
    expect(app.get('.studio-preview-source').text()).not.toContain('Variant')
    app.unmount()
    app = open('7')
    const oldKey = 'formivue-document-project-business-demo-v7'
    const old = localStorage.getItem(oldKey)!
    expect(JSON.parse(old).project.variants[0].uiOverrides).toBeUndefined()
    app.unmount()
    app = open()
    await flushPromises()
    expect(localStorage.getItem(oldKey)).toBe(old)
    const source = () =>
      app.get<HTMLSelectElement>('.studio-preview-source select')
    const initial = JSON.parse(localStorage.getItem(key)!)
    expect(initial.selected).toBe('')
    expect(initial.applied).toBeUndefined()
    expect(source().element.value).toBe('canvas')
    const read = (name: string) =>
      app.get<HTMLInputElement>('[data-studio-preview] [id$=".' + name + '"]')
        .element.value
    for (const [id, employee, amount, advance] of [
      ['variant:Madrid', 'Nora Benali', '720', '360'],
      ['draft:Madrid', 'Nora Benali', '1440', '864'],
      ['variant:Paris', 'Hugo Perrin', '380', '114'],
      ['draft:Paris', 'Hugo Perrin', '840', '420'],
      ['canvas', 'Camille Martin', '320', '160'],
    ]) {
      await source().setValue(id)
      await vi.waitFor(() => {
        expect(read('employee')).toBe(employee)
        expect(read('amount').replace(',', '')).toBe(amount)
        expect(read('advance')).toBe(advance)
        const titles = app
          .findAll('[data-studio-preview] .travel-card [data-slot=card-title]')
          .map((title) => title.text())
        if (id.endsWith('Madrid')) {
          expect(titles[0]).toBe('Madrid · Mission budget')
          expect(app.find('.travel-cover.travel-madrid').exists()).toBe(true)
        } else if (id.endsWith('Paris')) {
          expect(titles.slice(0, 2)).toEqual([
            'Paris · Site audit',
            'Travel and accommodation',
          ])
          expect(app.find('.travel-cover.travel-paris').exists()).toBe(true)
        } else {
          expect(titles[0]).toBe('01 · Trip details')
          expect(app.find('.travel-cover').exists()).toBe(false)
        }
        if (id !== 'canvas')
          expect(read('expenseTotal').replace(',', '')).toBe(amount)
      })
    }
    await source().setValue('draft:Paris')
    app.unmount()
    app = open()
    expect(source().element.value).toBe('canvas')
    expect(JSON.parse(localStorage.getItem(key)!).drafts).toEqual(
      initial.drafts,
    )
    expect(
      localStorage.getItem('formivue-document-project-business-demo-v6'),
    ).toBe(previous)
  } finally {
    app.unmount()
    history.replaceState(null, '', url)
    for (const k of Object.keys(localStorage))
      if (/business-demo-v[678]/.test(k)) localStorage.removeItem(k)
  }
}, 20000)
