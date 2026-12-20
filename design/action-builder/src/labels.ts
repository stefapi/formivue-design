import { actionLabels } from '@formivue-design/vue-settings-form'
const labels = {
  ...actionLabels,
  selectionHint: [
    'Apply before selecting another button to keep your changes.',
    'Appliquez vos modifications avant de sélectionner un autre bouton pour les conserver.',
    'Aplica los cambios antes de seleccionar otro botón para conservarlos.',
  ],
  moveHint: [
    'Move from a step button with Alt + ↑ or Alt + ↓.',
    'Sur un bouton d’étape, utilisez Alt + ↑ ou Alt + ↓ pour déplacer l’étape.',
    'En un botón del paso, usa Alt + ↑ o Alt + ↓ para moverlo.',
  ],
  movedStep: ['Step moved', 'Étape déplacée', 'Paso movido'],
  copiedStep: ['Step duplicated', 'Étape dupliquée', 'Paso duplicado'],
  removedStep: ['Step removed', 'Étape supprimée', 'Paso eliminado'],
  addedStep: ['Step added', 'Étape ajoutée', 'Paso añadido'],
  path: ['Selection path', 'Chemin de sélection', 'Ruta de selección'],
  depth: ['Depth', 'Profondeur', 'Profundidad'],
  stepCount: ['Steps', 'Étapes', 'Pasos'],
  nestedError: ['Open error', 'Voir l’erreur', 'Ver error'],
  callSettings: ['This call only', 'Cet appel uniquement', 'Solo esta llamada'],
  sharedEdit: [
    'Edit shared definition',
    'Modifier la définition partagée',
    'Editar la definición compartida',
  ],
  sharedNew: [
    'Create and call a global action',
    'Créer et appeler une action globale',
    'Crear y llamar una acción global',
  ],
  sharedTitle: [
    'Shared definition',
    'Définition partagée',
    'Definición compartida',
  ],
  sharedStage: [
    'Keep in draft',
    'Garder dans le brouillon',
    'Guardar en borrador',
  ],
  sharedPending: [
    'Shared changes pending. Apply to update all callers.',
    'Modifications partagées en attente. Appliquer mettra à jour tous les appels.',
    'Cambios compartidos pendientes. Aplicar actualizará todas las llamadas.',
  ],
  sharedUses: [
    'Uses in this form',
    'Utilisations dans le formulaire',
    'Usos en el formulario',
  ],
  sharedCycle: [
    'This action and its callers are excluded to avoid circular calls.',
    'Cette action et ses appelants sont exclus pour éviter les appels circulaires.',
    'Esta acción y sus llamadores se excluyen para evitar ciclos.',
  ],

  filter: [
    'Filter by name or ID',
    'Filtrer par nom ou identifiant',
    'Filtrar por nombre o identificador',
  ],
  matches: ['Matches', 'Résultats', 'Resultados'],
  missingTarget: [
    'Target unavailable. Choose a replacement.',
    'Cible indisponible. Choisissez une autre cible.',
    'Destino no disponible. Elige otro destino.',
  ],
  missingParam: [
    'Parameter no longer declared',
    'Paramètre non déclaré',
    'Parámetro no declarado',
  ],
  stateProperty: [
    'Field property',
    'Propriété du champ',
    'Propiedad del campo',
  ],
  stateAction: [
    'Update field state',
    'Modifier l’état du champ',
    'Modificar el estado del campo',
  ],
  number: ['Number', 'Nombre', 'Número'],
  boolean: ['Boolean', 'Booléen', 'Booleano'],
  string: ['Text', 'Texte', 'Texto'],
  unknown: ['Any type', 'Type libre', 'Tipo libre'],
  null: ['Null', 'Nul', 'Nulo'],
  fixedValue: [
    'Use a fixed value',
    'Utiliser une valeur fixe',
    'Usar un valor fijo',
  ],

  views: [
    'Action editor views',
    'Vues de l’éditeur d’actions',
    'Vistas del editor de acciones',
  ],
  simulation: ['Simulation', 'Simulation', 'Simulación'],
  panel: ['Properties', 'Propriétés', 'Propiedades'],
  clickOnly: [
    'Only click actions can be edited here. Keep other events unchanged.',
    'Seules les actions au clic sont modifiables ici. Conservez les autres événements tels quels.',
    'Aquí solo se editan acciones de clic. Conserva los demás eventos sin cambios.',
  ],
  visual: ['Visual editor', 'Éditeur visuel', 'Editor visual'],
  invalidSource: [
    'Check the action structure, targets and parameters.',
    'Vérifiez la structure des actions, les cibles et les paramètres.',
    'Comprueba la estructura de las acciones, los destinos y los parámetros.',
  ],
  missingGlobal: [
    'Choose an available action and check its inputs.',
    'Choisissez une action disponible et vérifiez ses paramètres.',
    'Elige una acción disponible y revisa sus parámetros.',
  ],
  sharedHint: [
    'Changes to this sequence apply to every caller.',
    'Les modifications de cette séquence s’appliquent à tous ses appels.',
    'Los cambios de esta secuencia se aplican a todas las llamadas.',
  ],

  message: ['Message', 'Message', 'Mensaje'],
  level: ['Notification type', 'Type de notification', 'Tipo de notificación'],
  info: ['Information', 'Information', 'Información'],
  success: ['Success', 'Succès', 'Éxito'],
  warning: ['Warning', 'Attention', 'Aviso'],
  error: ['Error', 'Erreur', 'Error'],
  confirmHint: [
    'Place before the action in a sequence. Declining stops the next steps.',
    'Placez cette étape avant l’action dans une séquence. Un refus interrompt les étapes suivantes.',
    'Coloca este paso antes de la acción en una secuencia. Rechazar detiene los pasos siguientes.',
  ],
  notifyHint: [
    'Use the error branch to explain a failure. Displaying a message does not stop the sequence.',
    'Utilisez la branche d’erreur pour expliquer un échec. Afficher un message laisse la séquence continuer.',
    'Usa la rama de error para explicar un fallo. Mostrar un mensaje permite que la secuencia continúe.',
  ],
  requiredMessage: [
    'Enter a plain text message.',
    'Saisissez un message en texte simple.',
    'Escribe un mensaje de texto sin formato.',
  ],
  askExample: [
    'Send this request?',
    'Envoyer cette demande ?',
    '¿Enviar esta solicitud?',
  ],
  noticeExample: ['Request sent.', 'Demande envoyée.', 'Solicitud enviada.'],
  confirm: ['Confirm', 'Confirmer', 'Confirmar'],

  hostEvent: ['Event', 'Événement', 'Evento'],
  hostHandler: ['Function', 'Fonction', 'Función'],
  chooseHost: ['Choose…', 'Choisir…', 'Elegir…'],
  emitHint: [
    'Continue immediately, without a result.',
    'La séquence continue immédiatement, sans résultat.',
    'La secuencia continúa de inmediato, sin resultado.',
  ],
  callHint: [
    'Wait for the app before continuing.',
    'La séquence attend la réponse de l’application.',
    'La secuencia espera la respuesta de la aplicación.',
  ],
  returns: ['Results', 'Résultats', 'Resultados'],
  missingHost: [
    'Choose an available app action and check its inputs.',
    'Choisissez une action disponible et vérifiez ses paramètres.',
    'Elige una acción disponible y revisa sus parámetros.',
  ],
  workflow: [
    'Approval workflow',
    'Circuit de validation',
    'Circuito de aprobación',
  ],
  navigation: [
    'Form navigation',
    'Navigation du formulaire',
    'Navegación del formulario',
  ],
  approvalStep: ['Approval step', 'Étape de validation', 'Etapa de aprobación'],
  page: ['Destination page', 'Page de destination', 'Página de destino'],
  missingStep: [
    'Check the workflow and approval step.',
    'Vérifiez le circuit et l’étape de validation.',
    'Comprueba el circuito y la etapa de aprobación.',
  ],
  missingPage: [
    'Choose an available form page.',
    'Choisissez une page disponible du formulaire.',
    'Elige una página disponible del formulario.',
  ],
  flowHint: [
    'Moving forward validates each page crossed.',
    'Chaque page franchie est validée avant d’avancer.',
    'Cada página se valida antes de avanzar.',
  ],
  decisionHint: [
    'The current step and your role are checked when the action runs.',
    'L’étape en cours et votre rôle sont vérifiés à l’exécution.',
    'La etapa actual y tu rol se comprueban al ejecutar.',
  ],

  missingReaction: [
    'Choose a manual or mixed reaction.',
    'Choisissez une réaction manuelle ou mixte.',
    'Elige una reacción manual o mixta.',
  ],
  missingRule: [
    'Choose an enabled rule.',
    'Choisissez une règle active.',
    'Elige una regla activa.',
  ],
  rule: ['Business rule', 'Règle métier', 'Regla de negocio'],
  operation: ['Operation', 'Opération', 'Operación'],
  dryRun: [
    'Check the condition and count planned changes without writing.',
    'Tester la condition et compter les modifications prévues sans écrire.',
    'Comprobar la condición y contar los cambios sin escribir.',
  ],
  commitRule: [
    'Recheck the condition and apply the matching branch.',
    'Réévaluer la condition et appliquer la branche correspondante.',
    'Volver a evaluar la condición y aplicar la rama correspondiente.',
  ],

  chooseConnector: [
    'Choose a connector',
    'Choisir un connecteur',
    'Elegir un conector',
  ],
  missingConnector: [
    'Check the connector and its parameters.',
    'Vérifiez le connecteur et ses paramètres.',
    'Comprueba el conector y sus parámetros.',
  ],
  policy: ['Repeated clicks', 'Clics répétés', 'Clics repetidos'],
  drop: [
    'Ignore while running',
    'Ignorer pendant l’exécution',
    'Ignorar durante la ejecución',
  ],
  restart: [
    'Cancel and restart',
    'Annuler et relancer',
    'Cancelar y reiniciar',
  ],
  queue: ['Queue in order', 'Mettre en file d’attente', 'Poner en cola'],
  concurrent: [
    'Run concurrently',
    'Exécuter en parallèle',
    'Ejecutar en paralelo',
  ],
  options: ['Options', 'Options', 'Opciones'],
  override: [
    'Override a parameter',
    'Remplacer un paramètre',
    'Sustituir un parámetro',
  ],
  mapping: ['Destination', 'Destination', 'Destino'],
  writePolicy: [
    'For the same field, the latest request wins.',
    'Pour un même champ, la dernière requête est prioritaire.',
    'Para un mismo campo prevalece la última solicitud.',
  ],

  expression: [
    'Check the expression type and available variables.',
    'Vérifiez le type de l’expression et les variables disponibles.',
    'Comprueba el tipo y las variables disponibles.',
  ],
  dynamic: [
    'Use an expression',
    'Utiliser une expression',
    'Usar una expresión',
  ],
  addParam: ['Add parameter', 'Ajouter un paramètre', 'Añadir parámetro'],
  param: ['Parameter name', 'Nom du paramètre', 'Nombre del parámetro'],
  remove: ['Remove', 'Supprimer', 'Eliminar'],
  comment: ['Comment', 'Commentaire', 'Comentario'],
  command: ['Action', 'Action', 'Acción'],
  add: ['Add a step', 'Ajouter une étape', 'Añadir un paso'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  apply: ['Apply actions', 'Appliquer les actions', 'Aplicar acciones'],
  field: ['Field', 'Champ', 'Campo'],
  value: ['Value', 'Valeur', 'Valor'],
  yes: ['Yes', 'Oui', 'Sí'],
  no: ['No', 'Non', 'No'],
  select: ['Choose a field', 'Choisir un champ', 'Seleccionar un campo'],
  eq: ['Equals', 'Est égal à', 'Es igual a'],
  neq: ['Differs from', 'Est différent de', 'Es distinto de'],
  gt: ['Greater than', 'Est supérieur à', 'Mayor que'],
  gte: ['At least', 'Est supérieur ou égal à', 'Mayor o igual que'],
  lt: ['Less than', 'Est inférieur à', 'Menor que'],
  lte: ['At most', 'Est inférieur ou égal à', 'Menor o igual que'],
  contains: ['Contains', 'Contient', 'Contiene'],
  compare: ['Comparison', 'Comparaison', 'Comparación'],
  readonly: [
    'Custom configuration preserved.',
    'Configuration personnalisée conservée.',
    'Configuración personalizada conservada.',
  ],
  empty: [
    'Add at least one step.',
    'Ajoutez au moins une étape.',
    'Añade al menos un paso.',
  ],
  invalid: [
    'Check the field and value.',
    'Vérifiez le champ et la valeur.',
    'Comprueba el campo y el valor.',
  ],
  limit: [
    'Check the sequence, depth and identifiers.',
    'Vérifiez la séquence, la profondeur et les identifiants.',
    'Comprueba la secuencia, la profundidad y los identificadores.',
  ],
  conflict: [
    'Actions changed outside this editor. Reopen to reload.',
    'Les actions ont changé ailleurs. Rouvrez l’éditeur pour les actualiser.',
    'Las acciones han cambiado. Vuelve a abrir el editor.',
  ],
  optional: [
    'Leave empty to skip this branch.',
    'Laissez vide pour ignorer cette branche.',
    'Deja vacío para omitir esta rama.',
  ],
  help: [
    'Select a group to add steps. Drag steps to change their order or branch.',
    'Sélectionnez un groupe pour ajouter des étapes. Faites glisser une étape pour changer son ordre ou sa branche.',
    'Selecciona un grupo para añadir pasos. Arrastra los pasos para cambiar el orden o la rama.',
  ],
  dependent: [
    'Another step needs this result. Edit that step first.',
    'Une autre étape utilise ce résultat. Modifiez-la d’abord.',
    'Otra etapa usa este resultado. Modifícala primero.',
  ],
  rejected: [
    'Move or edit refused.',
    'Déplacement ou modification refusé.',
    'Movimiento o cambio rechazado.',
  ],
  fix: [
    'Correct the highlighted steps.',
    'Corrigez les étapes signalées.',
    'Corrige los pasos marcados.',
  ],
  id: ['Identifier', 'Identifiant', 'Identificador'],
}
export type Label = keyof typeof labels
export const language = (locale: string) =>
  locale.startsWith('fr') ? 1 : locale.startsWith('es') ? 2 : 0
export const translate = (locale: string) => (key: Label) =>
  labels[key][language(locale)]
