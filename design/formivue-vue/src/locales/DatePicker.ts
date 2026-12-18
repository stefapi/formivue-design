import { createLocales } from '@formivue-design/core'
export const DatePicker = {
  'en-US': {
    title: 'DatePicker',
    settings: {
      'x-component-props': {
        presets: 'Quick periods',
        picker: {
          title: 'Period',
          dataSource: ['Day', 'Week', 'Month', 'Quarter', 'Year'],
        },
        showTime: 'Show Time',
        placeholder: 'Placeholder',
      },
    },
  },
  'fr-FR': {
    title: 'Sélecteur de date',
    settings: {
      'x-component-props': {
        presets: 'Périodes prédéfinies',
        picker: {
          title: 'Période',
          dataSource: ['Jour', 'Semaine', 'Mois', 'Trimestre', 'Année'],
        },
        showTime: 'Afficher l’heure',
        placeholder: 'Texte indicatif',
      },
    },
  },
  'es-ES': {
    title: 'Selector de fecha',
    settings: {
      'x-component-props': {
        presets: 'Periodos predefinidos',
        picker: {
          title: 'Periodo',
          dataSource: ['Día', 'Semana', 'Mes', 'Trimestre', 'Año'],
        },
        showTime: 'Mostrar hora',
        placeholder: 'Texto de ejemplo',
      },
    },
  },
}

export const DateRangePicker = createLocales(DatePicker, {
  'en-US': { title: 'DateRange' },
  'fr-FR': { title: 'Plage de dates' },
  'es-ES': { title: 'Rango de fechas' },
})
