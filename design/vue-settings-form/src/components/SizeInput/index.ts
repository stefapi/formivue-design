// vue-settings-form — SizeInput / BackgroundSizeInput (port de l'ère) :
// createPolyInput sur NumberPicker vue-ui (InputNumber antd d'ère).
import { NumberPicker } from '@formivue-design/vue-ui'
import { createPolyInput } from '../PolyInput'

const takeNumber = (value: any) => {
  const num = String(value)
    .trim()
    .match(/^-?(?:\d+\.?\d*|\.\d+)/)?.[0]
  if (!num) return
  return Number(num)
}

const createUnitType = (type: string) => {
  return {
    type,
    component: NumberPicker,
    checker(value: any) {
      return String(value).includes(type)
    },
    toInputValue(value: any) {
      return takeNumber(value)
    },
    toChangeValue(value: any) {
      return `${value || 0}${type}`
    },
  }
}

const createSpecialSizeOption = (type: string) => ({
  type: type,
  checker(value: any) {
    if (value === type) return true
    return false
  },
  toChangeValue() {
    return type
  },
})

const NormalSizeOptions = [
  createSpecialSizeOption('inherit'),
  createSpecialSizeOption('auto'),
  createUnitType('px'),
  createUnitType('%'),
  createUnitType('vh'),
  createUnitType('em'),
]

export const SizeInput = createPolyInput(NormalSizeOptions, true)

export const BackgroundSizeInput = createPolyInput(
  [
    createSpecialSizeOption('cover'),
    createSpecialSizeOption('contain'),
    createUnitType('px'),
    createUnitType('%'),
    createUnitType('vh'),
    createUnitType('em'),
  ],
  true,
)
