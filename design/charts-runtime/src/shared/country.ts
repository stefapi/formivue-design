import { label } from './row-data'

// The build extracts only IDs. World geometry stays in the lazy map renderer.
declare const __FORMIVUE_COUNTRY_CODES__: string[]
const countryCodes = new Set(__FORMIVUE_COUNTRY_CODES__)

export const countryCode = (value: unknown) => {
  const code = label(value)?.trim().toUpperCase()
  return countryCodes.has(code) ? code : undefined
}
