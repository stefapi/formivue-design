import { materialLocales } from './shared'

export const Signature = materialLocales(
  ['Signature', 'Signature manuscrite', 'Firma manuscrita'],
  {
    allowType: [
      'Allow typing',
      'Autoriser la saisie du nom',
      'Permitir escribir el nombre',
    ],
    allowImport: [
      'Allow image import',
      'Autoriser l’import d’image',
      'Permitir importar imágenes',
    ],
    allowExport: [
      'Allow PNG download',
      'Autoriser le téléchargement PNG',
      'Permitir descargar PNG',
    ],
    lockOnConfirm: [
      'Lock after confirmation',
      'Verrouiller après validation',
      'Bloquear al confirmar',
    ],
    inkColor: [
      'Ink color (hex)',
      'Couleur de l’encre (hex)',
      'Color de tinta (hex)',
    ],
    strokeWidth: ['Stroke width', 'Épaisseur du trait', 'Grosor del trazo'],
    locale: ['Language', 'Langue', 'Idioma'],
  },
)
