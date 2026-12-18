import {
  computed,
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useId,
  watch,
  type InjectionKey,
  type PropType,
} from 'vue'
import { LifeCycleTypes, type Field } from '@formivue/core'
import { connect, mapProps, useField } from '@formivue/vue'
import { labelFromField } from './fields'
import { AutoCompleteInput } from './suggestion-control'
import { SuggestionLoaderKey, type SuggestionOption } from './context'

export interface AddressValue {
  street?: string
  line2?: string
  postalCode?: string
  city?: string
  region?: string
  country?: string
  latitude?: number
  longitude?: number
}
export interface AddressSuggestion extends AddressValue {
  street: string
  label?: string
}
export type AddressProvider = (request: {
  query: string
  locale: string
  field: string
  signal: AbortSignal
}) => Promise<readonly AddressSuggestion[]>
export const AddressProvidersKey: InjectionKey<
  Readonly<Record<string, AddressProvider>>
> = Symbol('Address providers')

const messages = {
  en: {
    address: 'Address',
    street: 'Street address',
    line2: 'Apartment, suite or floor',
    postalCode: 'Postal code',
    city: 'City',
    region: 'State or region',
    country: 'Country',
    latitude: 'Latitude',
    longitude: 'Longitude',
    locate: 'Use my position',
    locating: 'Locating…',
    unavailable: 'Location unavailable. Enter coordinates manually.',
    required: 'Complete the required address fields',
    invalid: 'Enter both latitude (−90 to 90) and longitude (−180 to 180)',
    loading: 'Searching…',
    empty: 'No results. Continue manually.',
    retry: 'Search unavailable. Retry',
  },
  fr: {
    address: 'Adresse',
    street: 'Numéro et rue',
    line2: 'Complément d’adresse',
    postalCode: 'Code postal',
    city: 'Ville',
    region: 'Région',
    country: 'Pays',
    latitude: 'Latitude',
    longitude: 'Longitude',
    locate: 'Utiliser ma position',
    locating: 'Localisation…',
    unavailable:
      'Position indisponible. Saisissez les coordonnées manuellement.',
    required: 'Complétez les champs obligatoires de l’adresse',
    invalid: 'Renseignez la latitude (−90 à 90) et la longitude (−180 à 180)',
    loading: 'Recherche…',
    empty: 'Aucun résultat. Poursuivez la saisie manuelle.',
    retry: 'Recherche indisponible. Réessayer',
  },
  es: {
    address: 'Dirección',
    street: 'Calle y número',
    line2: 'Piso o apartamento',
    postalCode: 'Código postal',
    city: 'Ciudad',
    region: 'Región',
    country: 'País',
    latitude: 'Latitud',
    longitude: 'Longitud',
    locate: 'Usar mi ubicación',
    locating: 'Localizando…',
    unavailable:
      'Ubicación no disponible. Introduzca las coordenadas manualmente.',
    required: 'Complete los campos obligatorios de la dirección',
    invalid: 'Introduzca latitud (−90 a 90) y longitud (−180 a 180)',
    loading: 'Buscando…',
    empty: 'Sin resultados. Continúe manualmente.',
    retry: 'Búsqueda no disponible. Reintentar',
  },
}
const fields = {
  street: 'address-line1',
  line2: 'address-line2',
  postalCode: 'postal-code',
  city: 'address-level2',
  region: 'address-level1',
  country: 'country-name',
}
const keys = Object.keys(fields) as (keyof typeof fields)[]
const requiredKeys = ['street', 'postalCode', 'city', 'country'] as const
function validPoint({ latitude, longitude }: AddressValue) {
  return (
    Number.isFinite(latitude) &&
    Math.abs(latitude) <= 90 &&
    Number.isFinite(longitude) &&
    Math.abs(longitude) <= 180
  )
}
function format(value: AddressValue) {
  return [
    value.street,
    value.line2,
    [value.postalCode, value.city].filter(Boolean).join(' '),
    value.region,
    value.country,
  ]
    .filter(Boolean)
    .join(', ')
}
interface Choice extends SuggestionOption {
  address: AddressValue
}
const Control = defineComponent({
  name: 'Address',
  inheritAttrs: false,
  props: {
    value: Object as PropType<AddressValue>,
    locale: { type: String, default: 'en' },
    placeholder: String,
    autocomplete: { type: Boolean, default: true },
    provider: { type: String, default: 'default' },
    minChars: { type: Number, default: 3 },
    debounce: { type: Number, default: 250 },
    maxResults: { type: Number, default: 6 },
    showLine2: { type: Boolean, default: true },
    showRegion: { type: Boolean, default: true },
    showCoordinates: { type: Boolean, default: true },
    allowGeolocation: Boolean,
    disabled: Boolean,
    readOnly: Boolean,
    readPretty: Boolean,
    required: Boolean,
    canvasPreview: Boolean,
    fieldPath: String,
  },
  emits: ['change', 'focus', 'blur'],
  setup(props, { attrs, emit }) {
    const field = useField<Field>()
    const id = useId()
    const providers = inject(AddressProvidersKey, {})
    const provider = computed(() =>
      props.autocomplete &&
      Object.prototype.hasOwnProperty.call(providers, props.provider)
        ? providers[props.provider]
        : undefined,
    )
    const t = computed(() =>
      props.locale?.startsWith('fr')
        ? messages.fr
        : props.locale?.startsWith('es')
          ? messages.es
          : messages.en,
    )
    const locked = computed(
      () =>
        props.readOnly ||
        props.disabled ||
        props.readPretty ||
        props.canvasPreview,
    )
    const locating = ref(false)
    const failed = ref(false)
    const generation = ref(0)
    let request = 0
    function cancel() {
      request++
      locating.value = failed.value = false
    }
    watch(
      [
        locked,
        () => props.value,
        () => props.showCoordinates,
        () => props.allowGeolocation,
        () => props.fieldPath,
      ],
      cancel,
    )
    provide(SuggestionLoaderKey, async ({ query, signal, field }) => {
      const lookup = provider.value
      if (!lookup) return []
      const results = await lookup({
        query,
        field,
        signal,
        locale: props.locale,
      })
      return results.flatMap<Choice>((result, index) => {
        if (typeof result?.street !== 'string' || !result.street.trim())
          return []
        const address: AddressValue = {}
        for (const key of keys)
          if (typeof result[key] === 'string' && result[key].trim())
            address[key] = result[key].trim()
        if (props.showCoordinates && validPoint(result)) {
          address.latitude = result.latitude
          address.longitude = result.longitude
        }
        return [
          {
            value: index,
            label:
              (typeof result.label === 'string' && result.label.trim()) ||
              format(address),
            address,
          },
        ]
      })
    })
    function commit(next: AddressValue) {
      if (locked.value) return
      cancel()
      emit('change', next)
    }
    function change(key: keyof AddressValue, value: string) {
      const next = { ...props.value }
      if (key === 'latitude' || key === 'longitude') {
        if (value === '') delete next[key]
        else next[key] = Number(value)
      } else {
        if (key !== 'line2' && next[key] !== value) {
          delete next.latitude
          delete next.longitude
        }
        if (value) next[key] = value
        else delete next[key]
      }
      commit(next)
    }
    function choose(item: Choice) {
      const next = { ...item.address }
      if (!props.showRegion) delete next.region
      if (!props.showLine2) delete next.line2
      if (!next.line2 && props.value?.line2) next.line2 = props.value.line2
      commit(next)
    }
    function locate() {
      if (
        locked.value ||
        !props.allowGeolocation ||
        !props.showCoordinates ||
        locating.value
      )
        return
      const token = ++request
      locating.value = true
      failed.value = false
      const reject = () => {
        if (token !== request) return
        locating.value = false
        failed.value = true
      }
      try {
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            if (
              token !== request ||
              locked.value ||
              !props.showCoordinates ||
              !props.allowGeolocation
            )
              return
            if (!validPoint(coords)) return reject()
            commit({
              ...props.value,
              latitude: coords.latitude,
              longitude: coords.longitude,
            })
          },
          reject,
          { timeout: 10000 },
        )
      } catch {
        reject()
      }
    }
    const validate = (value: AddressValue) => {
      if (
        props.required &&
        requiredKeys.some(
          (key) => typeof value?.[key] !== 'string' || !value[key].trim(),
        )
      )
        return t.value.required
      if (
        props.showCoordinates &&
        (value?.latitude != null || value?.longitude != null) &&
        !validPoint(value)
      )
        return t.value.invalid
      return ''
    }
    let subscription: number
    onMounted(() => {
      const target = field.value
      if (!target?.setValidator || props.canvasPreview) return
      const rules = target.validator
      target.setValidator([
        ...(Array.isArray(rules) ? rules : rules ? [rules] : []),
        validate,
      ])
      subscription = target.form.subscribe(({ type, payload }) => {
        if (
          type === LifeCycleTypes.ON_FORM_RESET ||
          (type === LifeCycleTypes.ON_FIELD_RESET && payload === target)
        ) {
          cancel()
          generation.value++
        }
      })
    })
    onBeforeUnmount(() => {
      cancel()
      const target = field.value
      if (subscription != null) target.form.unsubscribe(subscription)
      if (
        Array.isArray(target?.validator) &&
        target.validator.includes(validate)
      )
        target.setValidator(
          target.validator.filter((rule) => rule !== validate),
        )
    })
    function input(key: keyof AddressValue) {
      const numeric = key === 'latitude' || key === 'longitude'
      const required =
        props.required && requiredKeys.some((name) => name === key)
      const common = {
        id: id + '-' + key,
        'aria-label': t.value[key],
        'aria-required': required,
        disabled: props.disabled || props.canvasPreview,
        readOnly: props.readOnly,
        placeholder: key === 'street' ? props.placeholder : undefined,
      }
      const value = props.value?.[key]
      return h(
        'div',
        {
          key,
          class: [
            'min-w-0 space-y-1',
            key === 'street' || key === 'line2' ? 'col-span-full' : '',
          ],
        },
        [
          h(
            'label',
            { for: common.id, class: 'text-sm font-medium' },
            t.value[key] + (required ? ' *' : ''),
          ),
          key === 'street' && provider.value && !locked.value
            ? h(AutoCompleteInput, {
                ...common,
                key: JSON.stringify([
                  props.provider,
                  props.locale,
                  props.minChars,
                  props.debounce,
                  generation.value,
                ]),
                remote: true,
                connector: props.provider,
                fieldPath: props.fieldPath,
                value: props.value?.street,
                minChars: Math.max(1, props.minChars),
                maxResults: Math.max(1, props.maxResults),
                debounce: props.debounce,
                loadingText: t.value.loading,
                emptyText: t.value.empty,
                retryText: t.value.retry,
                onChange: (text: string) => change('street', text),
                onPick: (item: SuggestionOption) => choose(item as Choice),
              })
            : h('input', {
                ...common,
                type: numeric ? 'number' : 'text',
                autocomplete: numeric ? 'off' : fields[key],
                value: value ?? '',
                ...(numeric
                  ? {
                      min: key === 'latitude' ? -90 : -180,
                      max: key === 'latitude' ? 90 : 180,
                      step: 'any',
                    }
                  : {}),
                class:
                  'block w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:opacity-50',
                onInput: (event: Event) =>
                  change(key, (event.target as HTMLInputElement).value),
              }),
        ],
      )
    }
    return () => {
      const value = props.value ?? {}
      const name = String(attrs['aria-label'] || t.value.address)
      if (props.readPretty)
        return h('div', { ...attrs }, [
          h(
            'span',
            format({
              ...value,
              line2: props.showLine2 ? value.line2 : undefined,
              region: props.showRegion ? value.region : undefined,
            }) || '—',
          ),
          props.showCoordinates &&
            validPoint(value) &&
            h('div', value.latitude + ', ' + value.longitude),
        ])
      return h(
        'div',
        {
          ...attrs,
          role: 'group',
          'aria-label': name,
          class: [
            'grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3',
            attrs.class,
          ],
          onFocusin: (event: FocusEvent) => {
            if (
              !(event.currentTarget as HTMLElement).contains(
                event.relatedTarget as Node,
              )
            )
              emit('focus', event)
          },
          onFocusout: (event: FocusEvent) => {
            if (
              !(event.currentTarget as HTMLElement).contains(
                event.relatedTarget as Node,
              )
            )
              emit('blur', event)
          },
        },
        [
          ...keys
            .filter(
              (k) =>
                (k !== 'region' || props.showRegion) &&
                (k !== 'line2' || props.showLine2),
            )
            .map(input),
          props.showCoordinates && input('latitude'),
          props.showCoordinates && input('longitude'),
          props.showCoordinates &&
            props.allowGeolocation &&
            !props.readOnly &&
            h(
              'button',
              {
                type: 'button',
                class:
                  'col-span-full justify-self-start rounded border px-3 py-1 text-sm',
                disabled: locked.value || locating.value,
                onClick: locate,
              },
              locating.value ? t.value.locating : t.value.locate,
            ),
          failed.value &&
            h(
              'span',
              { role: 'alert', class: 'col-span-full text-destructive' },
              t.value.unavailable,
            ),
        ],
      )
    }
  },
})
export const Address = connect(
  Control,
  labelFromField,
  mapProps((_, field) => ({
    readPretty: field.pattern === 'readPretty',
    fieldPath: field.path.toString(),
    required: 'required' in field && field.required,
  })),
)
