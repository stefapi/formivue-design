import { componentSchema, editor, jsonArray } from './shared'
const navigation = { previousText: editor('Input'), nextText: editor('Input') }
export const Calendar = componentSchema({
  events: jsonArray({
    type: 'object',
    required: ['date', 'title'],
    properties: {
      date: { type: 'string', format: 'date' },
      title: { type: 'string' },
      status: { type: 'string', enum: ['event', 'available', 'busy'] },
    },
  }),
  initialDate: editor('Input', { placeholder: 'YYYY-MM-DD' }),
  locale: editor('Input'),
  sundayFirst: editor('Switch'),
  ...navigation,
  todayText: editor('Input'),
  availableText: editor('Input'),
  busyText: editor('Input'),
  emptyText: editor('Input'),
})
export const Tour = componentSchema({
  steps: jsonArray({
    type: 'object',
    required: ['title'],
    properties: {
      title: { type: 'string' },
      description: { type: 'string' },
      path: { type: 'string' },
    },
  }),
  startText: editor('Input'),
  ...navigation,
  finishText: editor('Input'),
  closeText: editor('Input'),
})
