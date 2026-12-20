import { defineComponent, h, type Component } from 'vue'
import { message, type Message } from '../../shared/language'

const navigation = {
  previousText: ['Previous', 'Précédent', 'Anterior'],
  nextText: ['Next', 'Suivant', 'Siguiente'],
} satisfies Record<string, Message>
const flow = {
  ...navigation,
  finishText: ['Finish', 'Terminer', 'Finalizar'],
  completedText: ['Completed', 'Terminé', 'Completado'],
  validationText: [
    'Check the highlighted fields before continuing.',
    'Vérifiez les champs signalés avant de continuer.',
    'Revisa los campos señalados antes de continuar.',
  ],
} satisfies Record<string, Message>
const transfer = {
  sourceTitle: ['Available', 'Disponibles', 'Disponibles'],
  targetTitle: ['Selected', 'Sélectionnés', 'Seleccionados'],
  searchLabel: ['Search', 'Rechercher', 'Buscar'],
  emptyText: ['No results', 'Aucun résultat', 'Sin resultados'],
  addText: ['Add', 'Ajouter', 'Añadir'],
  removeText: ['Remove', 'Retirer', 'Quitar'],
} satisfies Record<string, Message>
const suggestions = {
  emptyText: ['No suggestions', 'Aucune suggestion', 'Sin sugerencias'],
  loadingText: ['Loading…', 'Chargement…', 'Cargando…'],
  retryText: [
    'Search failed. Retry',
    'Échec de la recherche. Réessayer',
    'Error de búsqueda. Reintentar',
  ],
} satisfies Record<string, Message>
const matrix = {
  errorText: [
    'Invalid or missing value',
    'Valeur absente ou incorrecte',
    'Valor ausente o incorrecto',
  ],
  configText: [
    'Check row and column IDs, labels and types',
    'Vérifiez les identifiants, libellés et types des lignes et colonnes',
    'Compruebe los identificadores, etiquetas y tipos de filas y columnas',
  ],
} satisfies Record<string, Message>
const defaults: Record<string, Record<string, Message>> = {
  Statistic: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  Progress: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  QRCode: {
    errorText: [
      'Cannot encode this value',
      'Encodage impossible',
      'No se puede codificar el valor',
    ],
  },
  Timeline: { emptyText: ['No events', 'Aucun événement', 'Sin eventos'] },
  MultiDatePicker: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  ColorPicker: {
    opacityLabel: ['Opacity', 'Opacité', 'Opacidad'],
    clearLabel: ['Clear', 'Effacer', 'Borrar'],
  },
  Address: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  MediaUpload: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  RichText: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  Signature: { locale: ['en-US', 'fr-FR', 'es-ES'] },
  Matrix: matrix,
  MatrixTable: {
    ...matrix,
    importText: ['Import CSV', 'Importer un CSV', 'Importar CSV'],
  },
  TreeTransfer: transfer,
  TableTransfer: transfer,
  AutoComplete: {
    ...suggestions,
    placeholder: [
      'Start typing…',
      'Commencez à saisir…',
      'Empieza a escribir…',
    ],
  },
  Mentions: {
    ...suggestions,
    placeholder: [
      'Type a prefix to mention…',
      'Saisissez un préfixe pour mentionner…',
      'Escribe un prefijo para mencionar…',
    ],
  },
  Combobox: {
    placeholder: [
      'Search options…',
      'Rechercher une option…',
      'Buscar opciones…',
    ],
    emptyText: [
      'No matching options',
      'Aucune option correspondante',
      'No hay opciones coincidentes',
    ],
  },
  TagsInput: {
    placeholder: [
      'Add a tag…',
      'Ajouter une étiquette…',
      'Añadir una etiqueta…',
    ],
  },
  HoverCard: {
    triggerText: ['More information', 'Plus d’informations', 'Más información'],
  },
  Calendar: {
    locale: ['en-US', 'fr-FR', 'es-ES'],
    todayText: ['Today', 'Aujourd’hui', 'Hoy'],
    previousText: ['Previous month', 'Mois précédent', 'Mes anterior'],
    nextText: ['Next month', 'Mois suivant', 'Mes siguiente'],
    availableText: ['Available', 'Disponible', 'Disponible'],
    busyText: ['Busy', 'Occupé', 'Ocupado'],
    emptyText: ['No events', 'Aucun événement', 'Sin eventos'],
  },
  Tour: {
    ...navigation,
    startText: ['Start tour', 'Démarrer la visite', 'Iniciar visita'],
    finishText: flow.finishText,
    closeText: ['Close', 'Fermer', 'Cerrar'],
  },
  DataTable: {
    detailsText: ['Details', 'Détails', 'Detalles'],
    ...navigation,
    label: ['Data table', 'Tableau de données', 'Tabla de datos'],
    searchLabel: [
      'Search table',
      'Rechercher dans le tableau',
      'Buscar en la tabla',
    ],
    emptyText: ['No results', 'Aucun résultat', 'Sin resultados'],
  },
  Carousel: {
    label: ['Carousel', 'Carrousel', 'Carrusel'],
    previousText: [
      'Previous slide',
      'Diapositive précédente',
      'Diapositiva anterior',
    ],
    nextText: ['Next slide', 'Diapositive suivante', 'Diapositiva siguiente'],
  },
  Resizable: {
    handleLabel: [
      'Resize panels',
      'Redimensionner les panneaux',
      'Redimensionar paneles',
    ],
  },
  DropdownButton: { label: ['Actions', 'Actions', 'Acciones'] },
  ScrollArea: {
    label: ['Scrollable content', 'Contenu défilant', 'Contenido desplazable'],
  },
  Drawer: {
    closeText: ['Close', 'Fermer', 'Cerrar'],
    triggerText: ['Open', 'Ouvrir', 'Abrir'],
  },
  Sheet: {
    closeText: ['Close', 'Fermer', 'Cerrar'],
    triggerText: ['Open', 'Ouvrir', 'Abrir'],
  },
  Questionnaire: {
    ...flow,
    label: ['Questionnaire', 'Questionnaire', 'Cuestionario'],
  },
  Stepper: {
    ...flow,
    label: ['Stepper', 'Parcours par étapes', 'Navegación por pasos'],
  },
}

export function localizedMaterials<T extends Record<string, Component>>(
  materials: T,
): T {
  return Object.fromEntries(
    Object.entries(materials).map(([name, component]) => {
      const labels = defaults[name]
      if (!labels) return [name, component]
      return [
        name,
        defineComponent({
          inheritAttrs: false,
          setup(_, { attrs, slots }) {
            return () =>
              h(
                component,
                {
                  ...Object.fromEntries(
                    Object.entries(labels).map(([key, text]) => [
                      key,
                      message(text),
                    ]),
                  ),
                  ...attrs,
                },
                slots,
              )
          },
        }),
      ]
    }),
  ) as T
}
