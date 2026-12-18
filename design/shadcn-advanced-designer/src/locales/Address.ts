import { materialLocales } from './shared'
export const Address = materialLocales(
  ['Address and location', 'Adresse et localisation', 'Dirección y ubicación'],
  {
    placeholder: [
      'Street placeholder',
      'Indication pour la rue',
      'Ejemplo de calle',
    ],
    autocomplete: [
      'Address suggestions',
      'Suggestions d’adresses',
      'Sugerencias de direcciones',
    ],
    provider: [
      'Provider ID',
      'Identifiant du fournisseur',
      'Identificador del proveedor',
    ],
    minChars: [
      'Minimum characters',
      'Nombre minimal de caractères',
      'Caracteres mínimos',
    ],
    debounce: [
      'Search delay (ms)',
      'Délai de recherche (ms)',
      'Espera de búsqueda (ms)',
    ],
    maxResults: [
      'Maximum suggestions',
      'Nombre maximal de suggestions',
      'Máximo de sugerencias',
    ],
    showLine2: [
      'Show second line',
      'Afficher le complément d’adresse',
      'Mostrar segunda línea',
    ],
    showRegion: ['Show region', 'Afficher la région', 'Mostrar la región'],
    showCoordinates: [
      'Show coordinates',
      'Afficher les coordonnées',
      'Mostrar coordenadas',
    ],
    allowGeolocation: [
      'Offer device location',
      'Proposer la position de l’appareil',
      'Ofrecer ubicación del dispositivo',
    ],
    locale: ['Language', 'Langue', 'Idioma'],
  },
)
