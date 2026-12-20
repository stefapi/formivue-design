import { materialLocales } from './shared'
const title = ['Title', 'Titre', 'Título'] as const
const workflow = [
  'Follow workflow',
  'Suivre le workflow',
  'Seguir el flujo',
] as const
export const Descriptions = materialLocales(
  ['Summary', 'Récapitulatif', 'Resumen'],
  {
    title,
    staticItems: [
      'Values when no fields are selected (JSON)',
      'Valeurs sans champ sélectionné (JSON)',
      'Valores sin campos seleccionados (JSON)',
    ],
    fields: ['Fields to display', 'Champs à afficher', 'Campos a mostrar'],
    columns: ['Columns', 'Colonnes', 'Columnas'],
    bordered: ['Item borders', 'Bordures des champs', 'Bordes de campos'],
    emptyText: ['Missing value', 'Valeur absente', 'Valor ausente'],
  },
)
export const Timeline = materialLocales(
  ['Timeline', 'Historique', 'Historial'],
  {
    title,
    workflow,
    reverse: ['Newest first', 'Plus récent en premier', 'Más reciente primero'],
    events: ['Events (JSON)', 'Événements (JSON)', 'Eventos (JSON)'],
    emptyText: ['Empty history', 'Historique vide', 'Historial vacío'],
  },
)
export const Result = materialLocales(['Result', 'Résultat', 'Resultado'], {
  title,
  workflow,
  description: ['Message', 'Message', 'Mensaje'],
  status: [
    {
      title: 'Status',
      dataSource: [
        'Success',
        'Error',
        'Rejected',
        'Warning',
        'Pending',
        'Information',
      ],
    },
    {
      title: 'Statut',
      dataSource: [
        'Succès',
        'Erreur',
        'Refus',
        'Avertissement',
        'En attente',
        'Information',
      ],
    },
    {
      title: 'Estado',
      dataSource: [
        'Éxito',
        'Error',
        'Rechazado',
        'Advertencia',
        'Pendiente',
        'Información',
      ],
    },
  ],
})
