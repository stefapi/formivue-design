import { materialLocales } from './shared'
const navigation = {
  previousText: ['Previous', 'Précédent', 'Anterior'],
  nextText: ['Next', 'Suivant', 'Siguiente'],
} as const
export const Calendar = materialLocales(
  ['Calendar', 'Calendrier', 'Calendario'],
  {
    ...navigation,
    events: ['Events (JSON)', 'Événements (JSON)', 'Eventos (JSON)'],
    initialDate: ['Initial date', 'Date initiale', 'Fecha inicial'],
    locale: ['Locale', 'Langue et région', 'Configuración regional'],
    sundayFirst: [
      'Start on Sunday',
      'Commencer le dimanche',
      'Empezar el domingo',
    ],
    todayText: ['Today', 'Aujourd’hui', 'Hoy'],
    availableText: ['Available', 'Disponible', 'Disponible'],
    busyText: ['Busy', 'Occupé', 'Ocupado'],
    emptyText: ['No events', 'Aucun événement', 'Sin eventos'],
  },
)
export const Tour = materialLocales(
  ['Tour', 'Visite guidée', 'Visita guiada'],
  {
    ...navigation,
    steps: ['Steps (JSON)', 'Étapes (JSON)', 'Pasos (JSON)'],
    startText: ['Start', 'Démarrer', 'Iniciar'],
    finishText: ['Finish', 'Terminer', 'Finalizar'],
    closeText: ['Close', 'Fermer', 'Cerrar'],
  },
)
