import { materialLocales } from './shared'
const common = {
  rows: ['Rows (JSON)', 'Lignes (JSON)', 'Filas (JSON)'],
  columns: ['Columns (JSON)', 'Colonnes (JSON)', 'Columnas (JSON)'],
  errorText: [
    'Validation message',
    'Message de validation',
    'Mensaje de validación',
  ],
  configText: [
    'Configuration error',
    'Erreur de configuration',
    'Error de configuración',
  ],
} as const
export const Matrix = materialLocales(
  ['Matrix', 'Matrice de questionnaire', 'Matriz de encuesta'],
  {
    ...common,
    multiple: [
      'Multiple choices per row',
      'Choix multiples par ligne',
      'Varias opciones por fila',
    ],
  },
)
export const MatrixTable = materialLocales(
  ['Matrix Table', 'Grille de saisie', 'Tabla de entrada'],
  {
    ...common,
    allowPaste: ['Allow paste', 'Autoriser le collage', 'Permitir pegar'],
    allowImport: [
      'Allow CSV import',
      'Autoriser l’import CSV',
      'Permitir importar CSV',
    ],
    importText: ['Import button', 'Bouton d’import', 'Botón de importación'],
  },
)
