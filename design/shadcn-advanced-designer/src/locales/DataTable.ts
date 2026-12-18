import { materialLocales } from './shared'

export const DataTable = materialLocales(
  ['Data Table', 'Tableau de données', 'Tabla de datos'],
  {
    columns: ['Columns (JSON)', 'Colonnes (JSON)', 'Columnas (JSON)'],
    rows: ['Rows (JSON)', 'Lignes (JSON)', 'Filas (JSON)'],
    rowKey: ['Row key', 'Clé de ligne', 'Clave de fila'],
    pageSize: ['Rows per page', 'Lignes par page', 'Filas por página'],
    searchable: ['Searchable', 'Recherche', 'Búsqueda'],
    multiSort: ['Multiple sorting', 'Tri multiple', 'Ordenación múltiple'],
    detailsText: [
      'Details label',
      'Libellé des détails',
      'Etiqueta de detalles',
    ],
    label: ['Accessible label', 'Libellé accessible', 'Etiqueta accesible'],
    previousText: ['Previous button', 'Bouton Précédent', 'Botón Anterior'],
    nextText: ['Next button', 'Bouton Suivant', 'Botón Siguiente'],
    searchLabel: [
      'Search label',
      'Libellé de recherche',
      'Etiqueta de búsqueda',
    ],
    emptyText: [
      'Empty message',
      'Message sans résultat',
      'Mensaje sin resultados',
    ],
  },
)
