import { materialLocales } from './shared'
const common = {
  title: ['Title', 'Titre', 'Título'],
  sourcePath: ['Source', 'Source', 'Origen'],
  emptyText: ['Missing value', 'Valeur absente', 'Valor ausente'],
} as const
const locale = ['Locale', 'Langue et région', 'Configuración regional'] as const
export const Statistic = materialLocales(
  ['Statistic', 'Statistique', 'Estadística'],
  {
    ...common,
    locale,
    amount: ['Fixed amount', 'Montant fixe', 'Importe fijo'],
    format: [
      { title: 'Format', dataSource: ['Decimal', 'Currency', 'Percent'] },
      { title: 'Format', dataSource: ['Décimal', 'Devise', 'Pourcentage'] },
      { title: 'Formato', dataSource: ['Decimal', 'Moneda', 'Porcentaje'] },
    ],
    currency: ['Currency code', 'Code devise', 'Código de moneda'],
    precision: ['Decimal places', 'Décimales', 'Decimales'],
    useGrouping: ['Group digits', 'Grouper les chiffres', 'Agrupar dígitos'],
    prefix: ['Prefix', 'Préfixe', 'Prefijo'],
    suffix: ['Suffix', 'Suffixe', 'Sufijo'],
  },
)
export const Progress = materialLocales(
  ['Progress', 'Progression', 'Progreso'],
  {
    ...common,
    locale,
    current: ['Fixed value', 'Valeur fixe', 'Valor fijo'],
    goalPath: ['Goal source', 'Source de l’objectif', 'Origen del objetivo'],
    goal: ['Fixed goal', 'Objectif fixe', 'Objetivo fijo'],
    circular: ['Circular', 'Circulaire', 'Circular'],
    showPercent: [
      'Show percentage',
      'Afficher le pourcentage',
      'Mostrar porcentaje',
    ],
    showValues: ['Show values', 'Afficher les valeurs', 'Mostrar valores'],
  },
)
export const QRCode = materialLocales(['QR Code', 'Code QR', 'Código QR'], {
  ...common,
  content: ['Fixed content', 'Contenu fixe', 'Contenido fijo'],
  size: ['Size (px)', 'Taille (px)', 'Tamaño (px)'],
  level: ['Error correction', 'Correction d’erreur', 'Corrección de errores'],
  showText: ['Show content', 'Afficher le contenu', 'Mostrar contenido'],
  errorText: ['Encoding error', 'Erreur d’encodage', 'Error de codificación'],
})
