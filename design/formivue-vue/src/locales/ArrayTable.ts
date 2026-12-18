// ArrayTable maison : les props de table antd disparaissent (V1) — restent
// les messages d'actions du LoadTemplate + le locale de colonne.
export const ArrayTable = {
  'en-US': {
    settings: {
      'x-component-props': {
        resizable: 'Resizable columns',
        groupRows: 'Group rows by subtotal field',
        footerFilter: 'Filter totals',
        footerShowAdjustment: 'Show rounding adjustments beside subtotals',
        footerDistributeRounding:
          'Distribute rounding differences across subtotals',
        footerGroupBy: { title: 'Subtotal by', placeholder: 'No subtotals' },
      },
    },
    title: 'Array Table',
    addSortHandle: 'Add Sort Handle',
    addColumn: 'Add Column',
    addIndex: 'Add Index',
    addOperation: 'Add Operations',
  },
  'fr-FR': {
    settings: {
      'x-component-props': {
        resizable: 'Colonnes redimensionnables',
        groupRows: 'Regrouper les lignes par champ de sous-total',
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
    title: 'Tableau répétable',
    addSortHandle: 'Ajouter une poignée de tri',
    addColumn: 'Ajouter une colonne',
    addIndex: 'Ajouter un index',
    addOperation: 'Ajouter des opérations',
  },
  'es-ES': {
    settings: {
      'x-component-props': {
        resizable: 'Columnas ajustables',
        groupRows: 'Agrupar filas por campo de subtotal',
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
    title: 'Tabla de lista',
    addSortHandle: 'Añadir control de ordenación',
    addColumn: 'Añadir columna',
    addIndex: 'Añadir índice',
    addOperation: 'Añadir operaciones',
  },
}

export const ArrayTableColumn = {
  'en-US': {
    title: 'Column',
    settings: {
      'x-component-props': {
        title: 'Title',
        align: {
          title: 'Align',
          dataSource: ['Left', 'Right', 'Center'],
        },
        width: 'Width',
      },
    },
  },
  'fr-FR': {
    title: 'Colonne',
    settings: {
      'x-component-props': {
        title: 'Titre',
        align: {
          title: 'Alignement',
          dataSource: ['Gauche', 'Droite', 'Centre'],
        },
        width: 'Largeur',
      },
    },
  },
  'es-ES': {
    title: 'Columna',
    settings: {
      'x-component-props': {
        title: 'Título',
        align: {
          title: 'Alineación',
          dataSource: ['Izquierda', 'Derecha', 'Centro'],
        },
        width: 'Ancho',
      },
    },
  },
}
