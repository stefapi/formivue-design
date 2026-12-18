import { createLocales } from '@formivue-design/core'
import { Card } from './Card'

export const ArrayCards = createLocales(Card, {
  'en-US': {
    settings: {
      'x-component-props': {
        footerFilter: 'Filter totals',
        footerShowAdjustment: 'Show rounding adjustments beside subtotals',
        footerDistributeRounding:
          'Distribute rounding differences across subtotals',
        footerGroupBy: { title: 'Subtotal by', placeholder: 'No subtotals' },
      },
    },
    title: 'Array Cards',
    addIndex: 'Add Index',
    addOperation: 'Add Operations',
  },
  'fr-FR': {
    settings: {
      'x-component-props': {
        footerFilter: 'Filtrer les totaux',
        footerShowAdjustment:
          'Afficher les ajustements d’arrondi à côté des sous-totaux',
        footerDistributeRounding:
          'Répartir les écarts d’arrondi entre les sous-totaux',
        footerGroupBy: {
          title: 'Sous-totaux par',
          placeholder: 'Sans sous-totaux',
        },
      },
    },
    title: 'Cartes répétables',
    addIndex: 'Ajouter un index',
    addOperation: 'Ajouter des opérations',
  },
  'es-ES': {
    settings: {
      'x-component-props': {
        footerFilter: 'Filtrar totales',
        footerShowAdjustment:
          'Mostrar los ajustes de redondeo junto a los subtotales',
        footerDistributeRounding:
          'Repartir las diferencias de redondeo entre los subtotales',
        footerGroupBy: {
          title: 'Subtotales por',
          placeholder: 'Sin subtotales',
        },
      },
    },
    title: 'Lista de tarjetas',
    addIndex: 'Añadir índice',
    addOperation: 'Añadir operaciones',
  },
})
