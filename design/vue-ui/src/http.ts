import { inject, type InjectionKey } from 'vue'

// Hosts can provide one transport per component tree, including custom clients.
export interface HttpTransport {
  fetch: typeof fetch
  XMLHttpRequest: typeof XMLHttpRequest
}
export const HttpTransportKey: InjectionKey<HttpTransport> =
  Symbol('HttpTransport')
export const useHttpTransport = () => inject(HttpTransportKey, undefined)
