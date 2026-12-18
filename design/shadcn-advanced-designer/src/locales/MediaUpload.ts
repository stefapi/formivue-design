import { materialLocales } from './shared'

export const MediaUpload = materialLocales(
  ['Images and files', 'Images et fichiers', 'Imágenes y archivos'],
  {
    accept: ['Accepted types', 'Types acceptés', 'Tipos aceptados'],
    multiple: ['Multiple files', 'Fichiers multiples', 'Varios archivos'],
    maxCount: [
      'Maximum file count',
      'Nombre maximal de fichiers',
      'Máximo de archivos',
    ],
    maxSize: [
      'Maximum size per file (MiB)',
      'Taille maximale par fichier (Mio)',
      'Tamaño máximo por archivo (MiB)',
    ],
    gallery: ['Gallery', 'Galerie', 'Galería'],
    reorderable: [
      'Allow reordering',
      'Autoriser le réordonnancement',
      'Permitir reordenar',
    ],
    crop: ['Allow cropping', 'Autoriser le recadrage', 'Permitir recortar'],
    aspectRatio: [
      'Crop ratio (width / height)',
      'Ratio de recadrage (largeur / hauteur)',
      'Proporción (ancho / alto)',
    ],
    action: ['Upload URL', 'URL d’envoi', 'URL de envío'],
    method: ['HTTP method', 'Méthode HTTP', 'Método HTTP'],
    name: [
      'Multipart field name',
      'Nom du champ multipart',
      'Nombre del campo multipart',
    ],
    withCredentials: [
      'Include credentials',
      'Inclure les identifiants',
      'Incluir credenciales',
    ],
    locale: ['Language', 'Langue', 'Idioma'],
  },
)
