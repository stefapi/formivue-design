import { materialLocales } from './shared'

export const ToggleGroup = materialLocales(
  ['Toggle Group', 'Groupe de boutons', 'Grupo de botones'],
  {
    variant: [
      { title: 'Style', dataSource: ['Buttons', 'Segmented', 'Cards'] },
      { title: 'Style', dataSource: ['Boutons', 'Segmenté', 'Cartes'] },
      { title: 'Estilo', dataSource: ['Botones', 'Segmentado', 'Tarjetas'] },
    ],
    multiple: [
      'Multiple selection',
      'Sélection multiple',
      'Selección múltiple',
    ],
  },
)
