import type { Translate } from './palette-sample'

// Keep the material's mappings, including the distinct contracts of maps and networks.
export function chartSample(key: string, t: Translate, locale: string) {
  const rail = t('Rail', 'Train', 'Tren')
  const air = t('Air', 'Avion', 'Avión')
  const road = t('Road', 'Route', 'Carretera')
  const share = t(
    'Trips by mode of transport',
    'Déplacements par mode de transport',
    'Viajes por medio de transporte',
  )
  switch (key) {
    case 'BarChart':
    case 'StackedBarChart':
    case 'AreaChart':
    case 'LineChart': {
      const month = new Intl.DateTimeFormat(locale, {
        month: 'short',
        timeZone: 'UTC',
      })
      return {
        label: t(
          'Monthly bookings',
          'Réservations mensuelles',
          'Reservas mensuales',
        ),
        series: [
          { key: 'rail', title: rail },
          { key: 'air', title: air },
        ],
        rows: [42, 57, 51, 70, 64, 82].map((rail, i) => ({
          month: month.format(Date.UTC(2027, i, 1)),
          rail,
          air: [24, 18, 31, 23, 27, 19][i],
        })),
      }
    }
    case 'PieChart':
    case 'DonutChart':
    case 'RadialBarChart':
    case 'CircularBarChart':
      return {
        label: share,
        xKey: 'mode',
        valueKey: 'trips',
        rows: [
          { mode: rail, trips: 124 },
          { mode: air, trips: 48 },
          { mode: road, trips: 36 },
        ],
      }
    case 'ScatterChart':
      return {
        label: t(
          'Distance (km) and fare (€)',
          'Distance (km) et prix du billet (€)',
          'Distancia (km) y precio del billete (€)',
        ),
        rows: [35, 55, 43, 78, 97, 88, 122, 104, 151].map((y, i) => ({
          x: 120 + i * 85,
          y,
        })),
      }
    case 'BoxplotChart':
      return {
        label: t(
          'Nightly rates (€)',
          'Prix par nuit (€)',
          'Precios por noche (€)',
        ),
        rows: ['Lyon', 'Paris', 'Madrid'].flatMap((category, i) =>
          [85, 92, 98, 105, 110, 128, 154].map((n) => ({
            category,
            value: n + [8, 46, 16][i],
          })),
        ),
      }
    case 'TimelineChart':
      return {
        label: t(
          'Workshop planning',
          'Planning de l’atelier',
          'Planificación del taller',
        ),
        rows: [
          {
            phase: t('Preparation', 'Préparation', 'Preparación'),
            start: '2027-10-04',
            end: '2027-10-10',
          },
          {
            phase: t('Travel', 'Déplacement', 'Viaje'),
            start: '2027-10-12',
            end: '2027-10-14',
          },
          {
            phase: t('Follow-up', 'Suivi', 'Seguimiento'),
            start: '2027-10-14',
            end: '2027-10-18',
          },
        ],
      }
    case 'HeatmapChart':
    case 'NestedDonutChart':
    case 'TreemapChart':
      return {
        label: t(
          'Bookings by office and mode',
          'Réservations par bureau et transport',
          'Reservas por oficina y transporte',
        ),
        xKey: 'mode',
        rows: ['Lyon', 'Paris', 'Madrid'].flatMap((group, i) =>
          [rail, air, road].map((mode, j) => ({
            group,
            mode,
            value: [
              [42, 9, 15],
              [53, 25, 7],
              [34, 21, 17],
            ][i][j],
          })),
        ),
      }
    case 'ChordChart':
    case 'SankeyChart':
    case 'NetworkGraph':
      return {
        label: t('Passenger routes', 'Flux de voyageurs', 'Flujos de viajeros'),
        rows: [
          { from: 'Paris', to: 'Lyon', amount: 42 },
          { from: 'Lille', to: 'Lyon', amount: 18 },
          { from: 'Paris', to: 'Bordeaux', amount: 22 },
          { from: 'Lyon', to: 'Marseille', amount: 36 },
          { from: 'Lyon', to: 'Nice', amount: 24 },
          { from: 'Bordeaux', to: 'Madrid', amount: 22 },
        ],
      }
    case 'ChoroplethMap':
      return {
        label: t(
          'Trips by country',
          'Déplacements par pays',
          'Viajes por país',
        ),
        rows: [
          'FR',
          'ES',
          'PT',
          'DE',
          'IT',
          'BE',
          'US',
          'BR',
          'IN',
          'JP',
          'AU',
          'CA',
          'ZA',
        ].map((country, i) => ({
          country,
          value: [138, 92, 37, 105, 46, 72, 115, 63, 79, 105, 30, 51, 24][i],
        })),
      }
    case 'PointMap':
    case 'FlowMap': {
      const origin = { lat: 48.86, lon: 2.35 }
      const destinations = [
        { city: 'Lyon', lat: 45.76, lon: 4.84, value: 42 },
        { city: 'Madrid', lat: 40.42, lon: -3.7, value: 31 },
        { city: 'Berlin', lat: 52.52, lon: 13.4, value: 23 },
        { city: t('Rome', 'Rome', 'Roma'), lat: 41.9, lon: 12.5, value: 18 },
      ]
      return key === 'PointMap'
        ? {
            label: t(
              'Top destinations',
              'Destinations principales',
              'Destinos principales',
            ),
            rows: destinations,
          }
        : {
            label: t(
              'Departures from Paris',
              'Départs de Paris',
              'Salidas de París',
            ),
            rows: destinations.map(({ city, lat, lon, value }) => ({
              ...origin,
              label: 'Paris → ' + city,
              toLat: lat,
              toLon: lon,
              value,
            })),
          }
    }
    default:
      return {}
  }
}
