import { connect, mapProps, mapReadPretty } from '@formivue/vue'
import {
  NumberPicker as DNumberPicker,
  type NumberPresentation,
} from '@formivue-design/vue-ui'
import { ComposedPreviewText } from '../preview-text'

export function createNumberPicker(getLocale?: () => string) {
  return connect(
    DNumberPicker,
    mapReadPretty(ComposedPreviewText.NumberPicker as any),
    mapProps((props: NumberPresentation) => ({
      footerCalculations: undefined,
      footerAggregate: undefined,
      footerLabel: undefined,
      footerTotalFormat: undefined,
      footerSubtotalFormat: undefined,
      footerTotalSource: undefined,
      footerRoundingDistribution: undefined,
      footerShowAdjustment: undefined,
      footerTotalFilter: undefined,
      footerSubtotalFilter: undefined,
      locale: props.locale || (props.format ? getLocale?.() : undefined),
    })),
  )
}

export const NumberPicker = createNumberPicker()
