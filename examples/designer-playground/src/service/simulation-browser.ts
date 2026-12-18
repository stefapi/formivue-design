import type { SimulationClients } from '@formivue-design/rule-debugger'
import axios, {
  type AxiosAdapter,
  type AxiosInstance,
  type CreateAxiosDefaults,
} from 'axios'
import type { HttpTransport } from '@formivue-design/vue-ui'

// Axios caches its fetch adapters by environment. Use a single bridge and
// pass the transport per request so a replay cannot retain another form.
const dispatch = axios.getAdapter('fetch', {
  env: {
    Request: null,
    fetch(input, options: RequestInit & { simulationFetch?: typeof fetch }) {
      const { simulationFetch, ...init } = options
      return simulationFetch(input, init)
    },
  },
})

export function simulationBrowser(
  http: HttpTransport,
  $clients: SimulationClients,
) {
  const adapter: AxiosAdapter = (config) =>
    dispatch({
      ...config,
      fetchOptions: { ...config.fetchOptions, simulationFetch: http.fetch },
    })
  // Keep the session adapter even if a client normally requests native XHR.
  function scoped(instance: AxiosInstance) {
    instance.interceptors.request.use(
      (config) => {
        config.adapter = adapter
        return config
      },
      undefined,
      { synchronous: true },
    )
    const create = instance.create
    instance.create = (config?: CreateAxiosDefaults) =>
      scoped(create({ ...config, adapter }))
    return instance
  }
  const client = Object.assign(scoped(axios.create({ adapter })), {
    isAxiosError: axios.isAxiosError,
    isCancel: axios.isCancel,
  })
  const bindings = { ...http, axios: client, $clients }
  // A lexical window for compiled reactions. Do not patch browser globals
  // even temporarily: the designer and several previews can run together.
  const local: Window & typeof globalThis & { axios: typeof client } =
    new Proxy(Object.create(null), {
      get(target, key) {
        if (key in target) return target[key]
        if (key === 'self' || key === 'window' || key === 'globalThis')
          return local
        if (Object.prototype.hasOwnProperty.call(bindings, key))
          return Reflect.get(bindings, key)
        const value = Reflect.get(window, key, window)
        if (value === window) return local
        if (typeof value === 'function' && !value.prototype)
          return value.bind(window)
        return value
      },
      has: (target, key) =>
        key in target ||
        key in window ||
        Object.prototype.hasOwnProperty.call(bindings, key),
      set: (target, key, value) =>
        Object.prototype.hasOwnProperty.call(bindings, key)
          ? false
          : Reflect.set(target, key, value),
    })
  return { ...bindings, window: local, globalThis: local, self: local }
}
