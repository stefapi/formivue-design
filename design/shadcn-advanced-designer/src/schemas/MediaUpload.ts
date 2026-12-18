import { componentSchema, editor } from './shared'
export const MediaUpload = componentSchema({
  accept: editor('Input', { placeholder: 'image/*,.pdf' }),
  multiple: editor('Switch'),
  maxCount: editor('NumberPicker', { min: 1, precision: 0 }),
  maxSize: editor('NumberPicker', { min: 0.01, step: 0.01, precision: 2 }),
  gallery: editor('Switch'),
  reorderable: editor('Switch'),
  crop: editor('Switch'),
  aspectRatio: editor(
    'NumberPicker',
    { min: 0.01, step: 0.01, precision: 2, placeholder: '1, 1.5, 1.78…' },
    {
      'x-reactions': {
        fulfill: {
          state: { visible: '{{$values["x-component-props"].crop !== false}}' },
        },
      },
    },
  ),
  action: editor('Input', { placeholder: '/api/upload' }),
  method: editor(['POST', 'PUT', 'PATCH']),
  name: editor('Input', { placeholder: 'file' }),
  withCredentials: editor('Switch'),
  locale: editor('Input', { placeholder: 'fr-FR, en-US, es-ES' }),
})
