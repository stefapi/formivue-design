import {
  footerDistributionDefault,
  numberAggregates,
  usesRoundedSubtotals,
} from '@formivue/shared'
import type { TreeNode } from '@formivue-design/core'
import type { ISchema } from '@formivue/json-schema'

import { footerFieldOptions } from '../common/array-footer'
import { FooterCalculationsSetter } from '../common/FooterCalculationsSetter'
import { FooterFormatSetter } from '../common/FooterFormatSetter'
import { FooterTotalSourceSetter } from '../common/FooterTotalSourceSetter'
import { FooterFilterSetter } from '../common/FooterFilterSetter'
import { FooterAdjustmentVisibilitySetter } from '../common/FooterAdjustmentVisibilitySetter'
import { FooterRoundingDistributionSetter } from '../common/FooterRoundingDistributionSetter'

function tableDistribution(list?: TreeNode) {
  const props = list?.props['x-component-props']
  return footerDistributionDefault(
    props?.footerDistributeRounding,
    props?.footerRoundingDistribution,
  )
}

function calculationSetting(
  subtotal: boolean,
  kind: 'filter' | 'format' | 'source' | 'distribution' | 'visibility',
): ISchema {
  return {
    'x-decorator': kind === 'filter' ? 'FormItem' : undefined,
    'x-reactions': (field, { $node }: { $node?: TreeNode }) => {
      const list = $node
        ?.getParents()
        .find((parent) => parent.props.type === 'array')
      const props = field.form.values['x-component-props']
      const aggregate = props?.footerAggregate
      const grouped = !!list?.props['x-component-props']?.footerGroupBy
      const tableDefault =
        list?.props['x-component-props']?.footerTotalSource ?? 'rows'
      const fromGroups =
        !subtotal &&
        usesRoundedSubtotals(props?.footerTotalSource ?? tableDefault, grouped)
      const visible =
        ['ArrayCards', 'ArrayTable'].includes(list?.props['x-component']) &&
        numberAggregates.includes(aggregate) &&
        (grouped || (!subtotal && kind !== 'source')) &&
        (!['distribution', 'visibility'].includes(kind) ||
          (grouped && aggregate === 'sum')) &&
        !(fromGroups && kind === 'filter')
      if (visible) {
        if (kind === 'source')
          field.setComponent(FooterTotalSourceSetter, { tableDefault })
        else if (kind === 'distribution')
          field.setComponent(FooterRoundingDistributionSetter, {
            tableDefault: tableDistribution(list),
          })
        else if (kind === 'visibility')
          field.setComponent(FooterAdjustmentVisibilitySetter, {
            tableDefault:
              list?.props['x-component-props']?.footerShowAdjustment === true,
          })
        else if (kind === 'format')
          field.setComponent(FooterFormatSetter, {
            subtotal,
            fixedStage: fromGroups || aggregate === 'count',
          })
        else
          field.setComponent(FooterFilterSetter, {
            options: footerFieldOptions(list),
            independent: true,
          })
      }
      field.setDisplay(visible ? 'visible' : 'hidden')
    },
  }
}

export const NumberPicker: ISchema = {
  type: 'object',
  properties: {
    format: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      enum: ['decimal', 'currency', 'percent'],
      'x-component-props': { defaultValue: 'decimal' },
    },
    currency: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
      'x-component-props': { placeholder: 'EUR', maxLength: 3 },
      'x-reactions': {
        fulfill: {
          state: {
            display:
              '{{ $values["x-component-props"]?.format === "currency" ? "visible" : "hidden" }}',
          },
        },
      },
    },
    locale: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
      'x-component-props': { placeholder: 'fr-FR, en-US, es-ES…' },
    },
    useGrouping: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
      'x-component-props': { defaultChecked: true },
    },
    precision: {
      'x-component-props': { min: 0, max: 18, step: 1 },
      type: 'number',
      'x-decorator': 'FormItem',
      'x-component': 'NumberPicker',
    },
    footerAggregate: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      enum: ['none', ...numberAggregates],
      'x-component-props': { defaultValue: 'none' },
      'x-reactions': (field, { $node }: { $node?: TreeNode }) => {
        const array = $node
          ?.getParents()
          .find((parent) => parent.props.type === 'array')
        field.setDisplay(
          ['ArrayCards', 'ArrayTable'].includes(array?.props['x-component'])
            ? 'visible'
            : 'hidden',
        )
      },
    },
    footerTotalSource: calculationSetting(false, 'source'),
    footerRoundingDistribution: calculationSetting(false, 'distribution'),
    footerShowAdjustment: calculationSetting(false, 'visibility'),
    footerTotalFilter: calculationSetting(false, 'filter'),
    footerSubtotalFilter: calculationSetting(true, 'filter'),
    footerTotalFormat: calculationSetting(false, 'format'),
    footerSubtotalFormat: calculationSetting(true, 'format'),
    footerLabel: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
      'x-reactions': {
        fulfill: {
          state: {
            display:
              '{{ $values["x-component-props"]?.footerAggregate && $values["x-component-props"].footerAggregate !== "none" ? "visible" : "hidden" }}',
          },
        },
      },
    },
    footerCalculations: {
      'x-decorator': 'FormItem',
      'x-reactions': (field, { $node }: { $node?: TreeNode }) => {
        const list = $node
          ?.getParents()
          .find((parent) => parent.props.type === 'array')
        const visible = ['ArrayCards', 'ArrayTable'].includes(
          list?.props['x-component'],
        )
        if (visible)
          field.setComponent(FooterCalculationsSetter, {
            options: footerFieldOptions(list),
            grouped: !!list?.props['x-component-props']?.footerGroupBy,
            tableDistribution: tableDistribution(list),
            tableShowAdjustment:
              list?.props['x-component-props']?.footerShowAdjustment === true,
            tableDefault:
              list?.props['x-component-props']?.footerTotalSource ?? 'rows',
          })
        field.setDisplay(visible ? 'visible' : 'hidden')
      },
    },
    max: {
      type: 'number',
      'x-decorator': 'FormItem',
      'x-component': 'NumberPicker',
    },
    min: {
      type: 'number',
      'x-decorator': 'FormItem',
      'x-component': 'NumberPicker',
    },
    step: {
      type: 'number',
      'x-decorator': 'FormItem',
      'x-component': 'NumberPicker',
      'x-component-props': {
        defaultValue: 1,
      },
    },
    placeholder: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  },
}
