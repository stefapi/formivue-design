import { materialLocales } from './shared'

const common = {
  sourceTitle: [
    'Source title',
    'Titre des éléments disponibles',
    'Título de disponibles',
  ],
  targetTitle: ['Target title', 'Titre de la sélection', 'Título de selección'],
  searchable: ['Searchable', 'Recherche', 'Búsqueda'],
  searchLabel: ['Search hint', 'Indication de recherche', 'Texto de búsqueda'],
  emptyText: [
    'Empty message',
    'Message sans résultat',
    'Mensaje sin resultados',
  ],
  addText: ['Add button', 'Bouton Ajouter', 'Botón Añadir'],
  removeText: ['Remove button', 'Bouton Retirer', 'Botón Quitar'],
} as const
export const TreeTransfer = materialLocales(
  ['Tree Transfer', 'Transfert arborescent', 'Transferencia en árbol'],
  common,
)
export const TableTransfer = materialLocales(
  ['Table Transfer', 'Transfert par tableau', 'Transferencia en tabla'],
  {
    ...common,
    columns: ['Columns (JSON)', 'Colonnes (JSON)', 'Columnas (JSON)'],
    pageSize: ['Rows per page', 'Lignes par page', 'Filas por página'],
  },
)
