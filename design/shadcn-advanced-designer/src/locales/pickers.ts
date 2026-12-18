import { materialLocales } from './shared'
export const MultiDatePicker = materialLocales(
  ['Multiple dates', 'Dates multiples', 'Fechas múltiples'],
  {
    placeholder: ['Placeholder', 'Texte indicatif', 'Marcador de posición'],
    min: ['Earliest date', 'Première date autorisée', 'Fecha mínima'],
    max: ['Latest date', 'Dernière date autorisée', 'Fecha máxima'],
    maxCount: ['Maximum dates', 'Nombre maximal de dates', 'Máximo de fechas'],
    disabledDates: [
      'Unavailable dates (JSON)',
      'Dates indisponibles (JSON)',
      'Fechas no disponibles (JSON)',
    ],
    locale: ['Locale', 'Langue du calendrier', 'Idioma del calendario'],
  },
)
export const ColorPicker = materialLocales(
  ['Color picker', 'Sélecteur de couleur', 'Selector de color'],
  {
    alpha: [
      'Allow transparency',
      'Autoriser la transparence',
      'Permitir transparencia',
    ],
    presets: [
      'Palette (HEX, JSON)',
      'Palette (HEX, JSON)',
      'Paleta (HEX, JSON)',
    ],
    allowClear: ['Allow clearing', 'Autoriser l’effacement', 'Permitir borrar'],
    opacityLabel: [
      'Opacity label',
      'Libellé d’opacité',
      'Etiqueta de opacidad',
    ],
    clearLabel: ['Clear button', 'Bouton Effacer', 'Botón Borrar'],
  },
)
