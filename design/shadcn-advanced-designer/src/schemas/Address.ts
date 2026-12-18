import { componentSchema, editor } from './shared'

const whenEnabled = (name: string) => ({
  'x-reactions': {
    fulfill: {
      state: {
        visible: '{{$values["x-component-props"].' + name + ' !== false}}',
      },
    },
  },
})
const search = whenEnabled('autocomplete')
export const Address = componentSchema({
  placeholder: editor('Input'),
  autocomplete: editor('Switch'),
  provider: editor('Input', { placeholder: 'default' }, search),
  minChars: editor('NumberPicker', { min: 1, precision: 0 }, search),
  debounce: editor('NumberPicker', { min: 0, precision: 0 }, search),
  maxResults: editor('NumberPicker', { min: 1, precision: 0 }, search),
  showLine2: editor('Switch'),
  showRegion: editor('Switch'),
  showCoordinates: editor('Switch'),
  allowGeolocation: editor('Switch', undefined, whenEnabled('showCoordinates')),
  locale: editor('Input', { placeholder: 'fr-FR, en-US, es-ES' }),
})
