import { materialLocales } from './shared'
const common = {
  placeholder: ['Placeholder', 'Texte indicatif', 'Marcador de posición'],
  minChars: [
    'Minimum characters',
    'Nombre minimal de caractères',
    'Caracteres mínimos',
  ],
  maxResults: [
    'Maximum suggestions',
    'Nombre maximal de suggestions',
    'Máximo de sugerencias',
  ],
  emptyText: [
    'No results message',
    'Message sans résultat',
    'Mensaje sin resultados',
  ],
  remote: [
    'Remote suggestions',
    'Suggestions distantes',
    'Sugerencias remotas',
  ],
  connector: [
    'Options connector',
    'Connecteur d’options',
    'Conector de opciones',
  ],
  debounce: [
    'Search delay (ms)',
    'Délai de recherche (ms)',
    'Retraso de búsqueda (ms)',
  ],
  loadingText: ['Loading message', 'Message de chargement', 'Mensaje de carga'],
  retryText: ['Retry button', 'Bouton Réessayer', 'Botón Reintentar'],
} as const
export const AutoComplete = materialLocales(
  ['AutoComplete', 'Saisie semi-automatique', 'Autocompletar'],
  common,
)
export const Mentions = materialLocales(['Mentions', 'Mentions', 'Menciones'], {
  ...common,
  prefixes: ['Prefixes (JSON)', 'Préfixes (JSON)', 'Prefijos (JSON)'],
  rows: ['Rows', 'Nombre de lignes', 'Filas'],
})
