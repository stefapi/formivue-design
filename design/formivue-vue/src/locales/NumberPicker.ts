export const NumberPicker = {
  'en-US': {
    title: 'NumberInput',
    settings: {
      'x-component-props': {
        footerCalculations: 'Additional calculations',
        footerAggregate: {
          title: 'Footer calculation',
          dataSource: [
            'None',
            'Sum',
            'Average',
            'Minimum',
            'Maximum',
            'Row count',
          ],
        },
        footerLabel: 'Footer label',
        footerTotalFilter: 'Total filter',
        footerSubtotalFilter: 'Subtotal filter',
        format: {
          title: 'Display format',
          dataSource: ['Number', 'Currency', 'Percentage (0.15 → 15%)'],
        },
        currency: 'Currency code (ISO 4217)',
        locale: 'Locale',
        useGrouping: 'Group thousands',
        precision: 'Displayed decimal places',
        max: 'Max',
        min: 'Min',
        step: 'Step',
        placeholder: 'Placeholder',
      },
    },
  },
  'fr-FR': {
    title: 'Champ numérique',
    settings: {
      'x-component-props': {
        footerCalculations: 'Calculs supplémentaires',
        footerAggregate: {
          title: 'Calcul en pied de tableau',
          dataSource: [
            'Aucun',
            'Somme',
            'Moyenne',
            'Minimum',
            'Maximum',
            'Nombre de lignes',
          ],
        },
        footerLabel: 'Libellé en pied de tableau',
        footerTotalFilter: 'Filtre du total',
        footerSubtotalFilter: 'Filtre des sous-totaux',
        format: {
          title: 'Format d’affichage',
          dataSource: [
            'Nombre',
            'Montant monétaire',
            'Pourcentage (0,15 → 15 %)',
          ],
        },
        currency: 'Code devise (ISO 4217)',
        locale: 'Langue et région',
        useGrouping: 'Séparateur de milliers',
        precision: 'Décimales affichées',
        max: 'Max.',
        min: 'Min.',
        step: 'Pas',
        placeholder: 'Texte indicatif',
      },
    },
  },
  'es-ES': {
    title: 'Campo numérico',
    settings: {
      'x-component-props': {
        footerCalculations: 'Cálculos adicionales',
        footerAggregate: {
          title: 'Cálculo al pie',
          dataSource: [
            'Ninguno',
            'Suma',
            'Media',
            'Mínimo',
            'Máximo',
            'Número de filas',
          ],
        },
        footerLabel: 'Etiqueta al pie',
        footerTotalFilter: 'Filtro del total',
        footerSubtotalFilter: 'Filtro de subtotales',
        format: {
          title: 'Formato de visualización',
          dataSource: ['Número', 'Moneda', 'Porcentaje (0,15 → 15 %)'],
        },
        currency: 'Código de moneda (ISO 4217)',
        locale: 'Idioma y región',
        useGrouping: 'Separador de miles',
        precision: 'Decimales visibles',
        max: 'Máx.',
        min: 'Mín.',
        step: 'Paso',
        placeholder: 'Texto de ejemplo',
      },
    },
  },
}
