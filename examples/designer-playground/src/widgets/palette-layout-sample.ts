import type { ITreeNode } from '@formivue-design/core'
import type { Translate } from './palette-sample'

export function layoutSample(
  key: string,
  field: ITreeNode,
  t: Translate,
  locale: string,
) {
  const settings = field.props['x-component-props']
  function input(name: string, title: string, value?: string): ITreeNode {
    return {
      componentName: 'Field',
      children: [],
      props: {
        name,
        type: 'string',
        title,
        default: value,
        'x-decorator': 'FormItem',
        'x-component': 'Input',
      },
    }
  }
  function section(
    component: string,
    name: string,
    title: string,
    children: ITreeNode[],
  ): ITreeNode {
    const label =
      component === 'FormTab.TabPane'
        ? 'tab'
        : component === 'FormCollapse.CollapsePanel'
          ? 'header'
          : 'title'
    return {
      componentName: 'Field',
      props: {
        type: 'void',
        name,
        'x-component': component,
        'x-component-props': { [label]: title },
      },
      children,
    }
  }
  const name = t('Full name', 'Nom complet', 'Nombre completo')
  const mail = t('Work email', 'E-mail professionnel', 'Correo profesional')
  const city = t('Destination', 'Destination', 'Destino')
  const traveller = t('Traveller', 'Voyageur', 'Viajero')
  const trip = t('Itinerary', 'Itinéraire', 'Itinerario')
  const contact = [
    input('person', name, 'Camille Martin'),
    input('email', mail, 'camille@example.org'),
  ]
  const itinerary = [
    input('from', t('Departure', 'Départ', 'Salida'), 'Paris'),
    input('to', city, 'Lyon'),
  ]
  const children: ITreeNode[] = []
  switch (key) {
    case 'ButtonGroup':
    case 'DropdownButton':
    case 'ActionBar':
      settings.label =
        key === 'DropdownButton'
          ? t('More actions', 'Autres actions', 'Más acciones')
          : t('Travel request', 'Demande de déplacement', 'Solicitud de viaje')
      for (const child of field.children ?? []) {
        const copy = {
          ...child,
          props: {
            ...child.props,
            'x-component-props': { ...child.props['x-component-props'] },
          },
        }
        layoutSample(child.props['x-component'], copy, t, locale)
        children.push(copy)
      }
      break
    case 'Button':
      settings.label = t(
        'Check my details',
        'Vérifier mes informations',
        'Comprobar mis datos',
      )
      break
    case 'Submit':
      settings.label = t(
        'Submit request',
        'Envoyer la demande',
        'Enviar solicitud',
      )
      break
    case 'Reset':
      settings.label = t(
        'Restore initial values',
        'Rétablir les valeurs initiales',
        'Restaurar valores iniciales',
      )
      break
    case 'Text':
      settings.content = t(
        'Keep your receipts and submit your expenses within 30 days of your return.',
        'Conservez vos justificatifs et déposez votre note de frais dans les 30 jours suivant votre retour.',
        'Guarda los justificantes y presenta tus gastos en los 30 días posteriores al viaje.',
      )
      break
    case 'object':
      children.push(...contact)
      break
    case 'Card':
      settings.title = traveller
      children.push(...contact)
      break
    case 'FormLayout':
      Object.assign(settings, { layout: 'horizontal', labelWidth: 130 })
      children.push(...contact)
      break
    case 'Space':
      children.push(...itinerary)
      break
    case 'FormGrid':
      for (const [i, child] of [
        ...itinerary,
        input('train', t('Train', 'Train', 'Tren'), 'TGV 6611'),
      ].entries())
        children.push(section('FormGrid.GridColumn', 'col' + i, '', [child]))
      break
    case 'Sheet':
    case 'Drawer':
      Object.assign(settings, {
        title: traveller,
        triggerText: t(
          'Edit contact details',
          'Modifier les coordonnées',
          'Editar datos de contacto',
        ),
      })
      children.push(...contact)
      break
    case 'ScrollArea':
      settings.height = 195
      children.push(
        ...contact,
        ...itinerary,
        input('hotel', t('Hotel', 'Hôtel', 'Hotel'), 'Lyon Centre'),
      )
      break
    case 'Questionnaire':
      settings.showProgress = true
      children.push(
        section(
          'QuestionnaireStep',
          'arrival',
          t(
            'Where will you travel?',
            'Quel est votre trajet ?',
            '¿Cuál es tu itinerario?',
          ),
          itinerary,
        ),
        section(
          'QuestionnaireStep',
          'needs',
          t(
            'Any special requirements?',
            'Des besoins particuliers ?',
            '¿Alguna necesidad especial?',
          ),
          [
            input(
              'meal',
              t(
                'Meal preference',
                'Préférence de repas',
                'Preferencia de comida',
              ),
              t('Vegetarian', 'Végétarien', 'Vegetariano'),
            ),
          ],
        ),
      )
      break
    case 'FormTab':
    case 'FormCollapse':
    case 'Stepper':
    case 'Resizable':
    case 'Carousel': {
      const component = {
        FormTab: 'FormTab.TabPane',
        FormCollapse: 'FormCollapse.CollapsePanel',
        Stepper: 'StepperStep',
        Resizable: 'ResizablePanel',
        Carousel: 'CarouselSlide',
      }[key]
      if (key === 'FormCollapse') settings.defaultOpenKeys = ['traveller']
      if (key === 'Stepper') settings.showProgress = true
      if (key === 'Resizable') settings.height = 240
      children.push(
        section(component, 'traveller', traveller, contact),
        section(component, 'route', trip, itinerary),
      )
      break
    }
    case 'ArrayCards':
    case 'ArrayTable': {
      const cards = key === 'ArrayCards'
      field.props.title = cards
        ? t('Travel group', 'Groupe de voyageurs', 'Grupo de viajeros')
        : t('Expense report', 'Note de frais', 'Informe de gastos')
      if (cards) settings.title = traveller
      settings.itemDefault = cards
        ? { person: '', email: '' }
        : { item: '', amount: 0 }
      field.props.default = cards
        ? [
            { person: 'Camille Martin', email: 'camille@example.org' },
            { person: 'Luis Vega', email: 'luis@example.org' },
          ]
        : [
            { item: 'TGV Paris → Lyon', amount: 86 },
            {
              item: t(
                'Hotel · 2 nights',
                'Hôtel · 2 nuits',
                'Hotel · 2 noches',
              ),
              amount: 240,
            },
            { item: 'TGV Lyon → Paris', amount: 100 },
            { item: t('Meals', 'Repas', 'Comidas'), amount: 61.5 },
          ]
      const remove = section(
        key + '.Remove',
        'remove',
        cards
          ? t('Remove traveller', 'Retirer le voyageur', 'Quitar viajero')
          : t('Remove expense', 'Supprimer la dépense', 'Eliminar gasto'),
        [],
      )
      const columns = [
        section(
          'ArrayTable.Column',
          'expense',
          t('Expense', 'Dépense', 'Gasto'),
          [
            {
              componentName: 'Field',
              children: [],
              props: {
                name: 'item',
                type: 'string',
                'x-component': 'Input',
                'x-component-props': {
                  'aria-label': t('Expense', 'Dépense', 'Gasto'),
                },
              },
            },
          ],
        ),
        section(
          'ArrayTable.Column',
          'cost',
          t('Amount (€)', 'Montant (€)', 'Importe (€)'),
          [
            {
              componentName: 'Field',
              children: [],
              props: {
                name: 'amount',
                type: 'number',
                'x-component': 'NumberPicker',
                'x-component-props': {
                  format: 'currency',
                  currency: 'EUR',
                  locale,
                  precision: 2,
                  min: 0,
                  footerAggregate: 'sum',
                  footerLabel: t(
                    'To reimburse',
                    'À rembourser',
                    'A reembolsar',
                  ),
                  'aria-label': t('Amount', 'Montant', 'Importe'),
                },
              },
            },
          ],
        ),
        section(
          'ArrayTable.Column',
          'actions',
          t('Actions', 'Actions', 'Acciones'),
          [remove],
        ),
      ]
      children.push(
        {
          componentName: 'Field',
          props: { type: 'object' },
          children: cards
            ? [
                section('ArrayCards.Index', 'index', '', []),
                input('person', name),
                input('email', mail),
                remove,
              ]
            : columns,
        },
        section(
          key + '.Addition',
          'add',
          cards
            ? t('Add a traveller', 'Ajouter un voyageur', 'Añadir viajero')
            : t('Add an expense', 'Ajouter une dépense', 'Añadir gasto'),
          [],
        ),
      )
      break
    }
    default:
      return false
  }
  field.children = children
  return true
}
