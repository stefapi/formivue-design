import { mount } from '@vue/test-utils'
import { defineComponent, h, ref, nextTick } from 'vue'
import { expect, test, vi } from 'vitest'
import {
  resolveConnectorBody,
  type ConnectorDocument,
} from '@formivue/connectors'
import { ConnectorBuilder } from '../index'

function setup(workflow = false) {
  const model = ref<ConnectorDocument>({
    version: '1.0',
    connectors: [
      {
        id: 'trip',
        name: 'Trip',
        method: 'POST',
        url: '/trip',
        parameters: [
          { name: 'city', field: 'town' },
          { name: 'currency', value: 'EUR' },
        ],
        output: { kind: 'value', field: 'price', path: 'price' },
      },
    ],
  })
  const validity = vi.fn()
  const available = ref(true)
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(ConnectorBuilder, {
          modelValue: model.value,
          fields: [
            ...(available.value
              ? [{ path: 'town', type: 'string' as const }]
              : []),
            { path: 'price' },
            ...(workflow
              ? [
                  { path: '$context.town' },
                  { path: '$steps.review.value.town' },
                  {
                    path: '$steps.future.value.town',
                    unavailableFor: ['trip'],
                  },
                ]
              : []),
            { path: 'lines', type: 'array', rowPaths: ['qty', 'price'] },
          ],
          'onUpdate:modelValue': (doc: ConnectorDocument) => {
            model.value = doc
          },
          onBodyValidity: validity,
        }),
    }),
  )
  const item = () => model.value.connectors[0]
  const payload = () =>
    resolveConnectorBody(JSON.parse(JSON.stringify(item().body)), (path) =>
      path === 'town' ? 'Lyon' : [1, 2],
    )
  const mode = (index: number) =>
    view.findAll('.fv-body-modes button')[index].trigger('click')
  const line = (index: number) =>
    view.findAll('.fv-body-tree [role=treeitem]')[index]
  const select = async (index: number) => {
    if (!line(index))
      await view
        .get('.fv-body-tree .fv-structure-tools > button')
        .trigger('click')
    await line(index).trigger('click')
  }
  const action = async (index: number, name: string) => {
    if (name === 'Toggle children')
      return line(index).get('.fv-structure-toggle').trigger('click')
    await line(index).trigger('contextmenu')
    const key = (
      {
        Duplicate: 'duplicate',
        'Move up': 'up',
        'Move to…': 'move',
        Remove: 'remove',
      } as Record<string, string>
    )[name]
    await view.get('[data-action="' + key + '"]').trigger('click')
  }
  const add = (name: string) =>
    view.get('.fv-body-add button[aria-label="' + name + '"]').trigger('click')
  const control = (label: string) =>
    view.get('.fv-structure-properties [aria-label="' + label + '"]')
  const set = async (index: number, label: string, v: string) => {
    await select(index)
    if (label === 'Form field') {
      await control(label).trigger('click')
      await view.get('[role=option][data-path="' + v + '"]').trigger('click')
    } else await control(label).setValue(v)
  }
  return {
    view,
    validity,
    item,
    payload,
    mode,
    action,
    add,
    set,
    line,
    select,
    control,
    available,
  }
}

test('builds nested arrays and objects, reorders and copies independent branches', async () => {
  const { mode, item, payload, action, add, set, line } = setup()
  const params = item().parameters
  await mode(1)
  expect(item().parameters).toEqual([])
  await add('Array')
  await set(3, 'Property', 'items')
  await add('Object')
  await add('Add property')
  await set(5, 'Property', 'qty')
  await set(5, 'Type', 'number')
  await set(5, 'Value', '2')
  await action(4, 'Duplicate')
  await set(7, 'Value', '3')
  await action(6, 'Move up')
  const expected = {
    city: 'Lyon',
    currency: 'EUR',
    items: [{ qty: 3 }, { qty: 2 }],
  }
  expect(payload()).toEqual(expected)
  await action(3, 'Toggle children')
  expect(line(4)).toBeUndefined()
  await action(3, 'Toggle children')
  await mode(0)
  expect(item().parameters).toEqual(params)
  expect(item().body).toBeUndefined()
  await mode(1)
  expect(payload()).toEqual(expected)
  await action(3, 'Toggle children')
  await action(4, 'Remove')
  expect(payload()).toEqual({ ...expected, items: [{ qty: 2 }] })
})

test('keeps invalid rows local until repaired and binds a whole list field', async () => {
  const { mode, view, validity, item, set, payload } = setup()
  await mode(1)
  const before = item().body
  for (const name of ['city', '__proto__', '']) {
    await set(2, 'Property', name)
    expect(view.find('.fv-structure-issue[data-severity=error]').exists()).toBe(
      true,
    )
    expect(item().body).toBe(before)
    expect(validity).toHaveBeenLastCalledWith('trip', false)
  }
  await mode(0)
  expect(validity).toHaveBeenLastCalledWith('trip', true)
  await mode(1)
  expect(validity).toHaveBeenLastCalledWith('trip', false)
  await set(2, 'Property', 'rows')
  await set(2, 'Type', 'field')
  expect(view.text()).toContain('Select an available field')
  await set(2, 'Form field', 'lines')
  expect(validity).toHaveBeenLastCalledWith('trip', true)
  expect(payload()).toEqual({ city: 'Lyon', rows: [1, 2] })
})

test('moves a property into a list by keyboard and edits typed array elements', async () => {
  const { mode, view, set, action, add, payload } = setup()
  await mode(1)
  await add('Array')
  await set(3, 'Property', 'flags')
  await action(2, 'Move to…')
  await view
    .findAll('.fv-body-tree [role=treeitem]')[3]
    .trigger('keydown', { key: 'Enter' })
  await view.get('[data-action=inside]').trigger('click')
  expect(payload()).toEqual({ city: 'Lyon', flags: ['EUR'] })
  await set(3, 'Type', 'boolean')
  await action(3, 'Duplicate')
  await set(4, 'Type', 'null')
  expect(payload()).toEqual({ city: 'Lyon', flags: [false, null] })
  await set(0, 'Type', 'number')
  await set(0, 'Value', '0')
  expect(payload()).toBe(0)
})

test('edits typed JSON in both directions without requiring Monaco', async () => {
  const { mode, view, payload, set, validity, item } = setup()
  await mode(2)
  const source = () => view.get<HTMLTextAreaElement>('.fv-body-code textarea')
  expect(view.find('.fv-body-toolbar button[aria-pressed]').exists()).toBe(
    false,
  )
  expect(JSON.parse(source().element.value)).toEqual({
    city: '{{town}}',
    currency: 'EUR',
  })
  const json = {
    trip: { city: '{{town}}', rows: '{{lines}}' },
    flags: [null, false, 2],
  }
  await source().setValue(JSON.stringify(json))
  expect(payload()).toEqual({
    trip: { city: 'Lyon', rows: [1, 2] },
    flags: [null, false, 2],
  })
  await mode(1)
  await set(1, 'Property', 'journey')
  await mode(2)
  expect(JSON.parse(source().element.value)).toEqual({
    journey: json.trip,
    flags: json.flags,
  })
  const last = item().body
  await source().setValue('{\n "x":1,"x":2}')
  expect(view.get('.fv-body-code [role=alert]').text()).toContain(
    '2:8 · Duplicate',
  )
  expect(item().body).toBe(last)
  expect(validity).toHaveBeenLastCalledWith('trip', false)
  expect(
    view.findAll('.fv-body-modes button')[1].attributes('disabled'),
  ).toBeDefined()
  await mode(0)
  await mode(2)
  expect(source().element.value).toContain('"x":1,"x":2')
  await source().setValue('false')
  expect(payload()).toBe(false)
  expect(validity).toHaveBeenLastCalledWith('trip', true)
})

test('inserts a selected field and completes a partial path at the cursor', async () => {
  const { mode, view, payload } = setup()
  await mode(2)
  const source = view.get<HTMLTextAreaElement>('.fv-body-code textarea')
  await source.setValue('{"name":"{{to')
  await source.trigger('keydown', { key: 'Enter' })
  expect(source.element.value).toBe('{"name":"{{town}}"')
  await source.setValue('{"rows":null}')
  source.element.setSelectionRange(8, 12)
  await view.get('.fv-body-toolbar select').setValue('lines')
  expect(payload()).toEqual({ rows: [1, 2] })
  await view.get('.fv-body-toolbar button').trigger('click')
  expect(source.element.value).toContain('\n  "rows"')
})

test('cannot convert unfinished visual rows to source', async () => {
  const { mode, view, set } = setup()
  await mode(1)
  await set(2, 'Property', 'city')
  await mode(2)
  expect(view.find('.fv-body-code').exists()).toBe(false)
  expect(view.text()).toContain('Duplicate property')
})

test('creates a map, relative formula, row filter and fallback from the visual editor', async () => {
  const { mode, view, payload, set, select, control } = setup()
  await mode(1)
  await set(0, 'Type', 'map')
  await select(1)
  expect((control('Form field').element as HTMLButtonElement).value).toBe(
    'lines',
  )
  await set(2, 'Type', 'formula')
  await set(2, 'Operator', 'multiply')
  await set(3, 'Type', 'row')
  await set(4, 'Value', '5')
  expect(payload()).toEqual([5, 10])
  await set(2, 'Type', 'if')
  await set(2, 'Operator', 'gt')
  await set(3, 'Type', 'row')
  await set(4, 'Type', 'number')
  await set(4, 'Value', '1')
  expect(payload()).toEqual([10])
  await select(2)
  await view.get('button[aria-label="Add fallback"]').trigger('click')
  expect(payload()).toEqual([null, 10])
  await mode(2)
  const text = view.get<HTMLTextAreaElement>('.fv-body-code textarea')
  expect(JSON.parse(text.element.value)).toEqual({
    $map: [
      '{{lines}}',
      { $if: ['gt', '{{@}}', 1, { $formula: ['multiply', '{{@}}', 5] }, null] },
    ],
  })
  await text.setValue(
    JSON.stringify({
      $map: ['{{lines}}', { $if: ['lt', '{{@}}', 2, '{{@}}'] }],
    }),
  )
  await mode(1)
  expect(payload()).toEqual([1])
  await select(2)
  expect((control('Operator').element as HTMLSelectElement).value).toBe('lt')
})

test('checks map sources and suggests relative fields without binding them globally', async () => {
  const { mode, view, item, validity } = setup()
  await mode(2)
  const source = view.get<HTMLTextAreaElement>('.fv-body-code textarea')
  const before = item().body
  await source.setValue('{"$map":["{{town}}","{{@}}"]}')
  expect(view.text()).toContain('Expected a list')
  expect(item().body).toBe(before)
  await source.setValue('{"$map":["{{lines}}","{{@.q')
  await source.trigger('keydown', { key: 'Enter' })
  expect(source.element.value).toContain('"{{@.qty}}"')
  await source.setValue(source.element.value + ']}')
  expect(validity).toHaveBeenLastCalledWith('trip', true)
  await mode(1)
  await view.findAll('.fv-body-tree [role=treeitem]')[2].trigger('click')
  const row = view.get('[aria-label="Row field"]')
  expect(row.text()).toBe('qty')
  await row.trigger('click')
  expect(view.findAll('.fv-variables [role=option]')).toHaveLength(3)
  await view.get('[role=option][data-path=""]').trigger('click')
  expect(row.text()).toBe('Whole row')
  await mode(2)
  await view
    .get('.fv-body-code textarea')
    .setValue('{"$map":["{{lines}}","{{@.constructor.x}}"]}')
  expect(validity).toHaveBeenLastCalledWith('trip', false)
})

test('keeps the previous POST when moving a row outside its scope and restores the binding when moved back', async () => {
  const { mode, view, item, action, validity, line, control } = setup()
  await mode(2)
  await view.get('.fv-body-code textarea').setValue(
    JSON.stringify({
      orders: { $map: ['{{lines}}', { qty: '{{@.qty}}' }] },
      outside: {},
    }),
  )
  await mode(1)
  await view.get('.fv-body-tree .fv-structure-tools > button').trigger('click')
  const before = item().body
  await action(4, 'Move to…')
  await line(5).trigger('keydown', { key: 'Enter' })
  await view.get('[data-action=inside]').trigger('click')
  await nextTick()
  expect(item().body).toBe(before)
  expect(view.find('.fv-rest-test').exists()).toBe(false)
  expect(validity).toHaveBeenLastCalledWith('trip', false)
  expect(view.get('.fv-structure-issue').text()).toContain(
    'Invalid row path or scope',
  )
  expect(control('Row field').attributes('aria-invalid')).toBe('true')
  await action(5, 'Move to…')
  await line(3).trigger('keydown', { key: 'Enter' })
  await view.get('[data-action=inside]').trigger('click')
  await nextTick()
  expect(validity).toHaveBeenLastCalledWith('trip', true)
  expect(view.find('.fv-rest-test').exists()).toBe(true)
  expect(item().body).toEqual(before)
  await control('Row field').trigger('click')
  expect(view.findAll('.fv-variables [role=option]')).toHaveLength(3)
})

test('rechecks field availability without losing the current row or publishing an invalid request', async () => {
  const { mode, view, select, item, available, validity } = setup()
  await mode(1)
  await select(1)
  const before = item().body
  available.value = false
  await nextTick()
  await nextTick()
  expect(validity).toHaveBeenLastCalledWith('trip', false)
  expect(view.find('.fv-rest-test').exists()).toBe(false)
  expect(
    view.get('.fv-structure-properties .fv-structure-issue').text(),
  ).toContain('Select an available field')
  expect(item().body).toBe(before)
  available.value = true
  await nextTick()
  await nextTick()
  expect(validity).toHaveBeenLastCalledWith('trip', true)
  expect(view.find('.fv-rest-test').exists()).toBe(true)
  expect(view.get('.fv-body-tree [aria-selected=true]').text()).toContain(
    'city',
  )
})

test('keeps mandatory fallback and operands fixed and allows removal of an optional fallback', async () => {
  const { mode, view, select, line, payload } = setup()
  await mode(2)
  await view.get('.fv-body-code textarea').setValue(
    JSON.stringify({
      $if: ['eq', 1, 1, { ok: { $if: ['eq', 0, 1, 'yes', 'no'] } }, null],
    }),
  )
  await mode(1)
  expect(line(1).find('button').exists()).toBe(false)
  expect(line(4).find('button').exists()).toBe(false)
  await view.get('.fv-body-tree .fv-structure-tools > button').trigger('click')
  await select(4)
  expect(payload()).toEqual({ ok: 'no' })
  await view.get('button[aria-label="Omit if false"]').trigger('click')
  expect(payload()).toEqual({})
  await mode(2)
  expect(
    view.get<HTMLTextAreaElement>('.fv-body-code textarea').element.value,
  ).not.toContain('"no"')
})

test('keeps duplicate parameters as separate rows and blocks testing until the draft is repaired', async () => {
  const { mode, item, view, set, payload, validity } = setup()
  item().parameters[1].name = 'city'
  await nextTick()
  await mode(1)
  expect(view.findAll('.fv-body-tree [role=treeitem]')).toHaveLength(3)
  expect(view.find('.fv-rest-test').exists()).toBe(false)
  expect(validity).toHaveBeenLastCalledWith('trip', false)
  await set(2, 'Property', 'currency')
  expect(payload()).toEqual({ city: 'Lyon', currency: 'EUR' })
  expect(view.find('.fv-rest-test').exists()).toBe(true)
})

test('restores valid JSON source before returning to the visual editor', async () => {
  const { mode, view, item, validity } = setup()
  await mode(2)
  const text = '{ "price": "{{town}}", "empty": null }'
  const source = () => view.get<HTMLTextAreaElement>('.fv-body-code textarea')
  await source().setValue(text)
  const last = item().body
  await source().setValue('{"price":')
  expect(item().body).toBe(last)
  await view
    .findAll('.fv-body-toolbar button')
    .find((button) => button.text() === 'Restore last valid JSON')!
    .trigger('click')
  expect(source().element.value).toBe(text)
  expect(validity).toHaveBeenLastCalledWith('trip', true)
  await mode(1)
  expect(view.findAll('[role=treeitem]')).toHaveLength(3)
  await mode(2)
  expect(source().element.value).toBe(text)
  expect(item().body).toEqual(last)
})

test('shows only authorized workflow sources and writes the selected scope', async () => {
  const { mode, view, item, select, control } = setup(true)
  await mode(1)
  await select(1)
  const trigger = () => control('Field or workflow variable')
  await trigger().trigger('click')
  expect(view.find('[data-path="future.value.town"]').exists()).toBe(false)
  const town = view.findAll('[role=option][data-path=town]')
  expect(town).toHaveLength(2)
  await town[1].trigger('click')
  expect(trigger().text()).toBe('$context.town')
  expect(JSON.stringify(item().body)).toContain('$context.town')
  await trigger().trigger('click')
  await view.get('[data-path="review.value.town"]').trigger('click')
  expect(JSON.stringify(item().body)).toContain('$steps.review.value.town')
})
