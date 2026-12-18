import type { SettingsSection } from '@formivue-design/vue-settings-form'

export const chartSections = (components: object): SettingsSection[] => [
  {
    id: 'chart-mapping',
    title: {
      'en-US': 'Axes and series',
      'fr-FR': 'Axes et séries',
      'es-ES': 'Ejes y series',
    },
    match: (node) =>
      Object.prototype.hasOwnProperty.call(
        components,
        node.props['x-component'],
      ),
    paths: [
      'xKey',
      'datePeriod',
      'startKey',
      'endKey',
      'sourceKey',
      'targetKey',
      'latitudeKey',
      'longitudeKey',
      'destinationLatitudeKey',
      'destinationLongitudeKey',
      'countRows',
      'categoryOrder',
      'groupKey',
      'valueKey',
      'aggregation',
      'series',
    ].map((key) => 'x-component-props.' + key),
  },
]
