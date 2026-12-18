import { FooterRoundingDistributionSetter } from '../common/FooterRoundingDistributionSetter'
import { FooterTotalSourceSetter } from '../common/FooterTotalSourceSetter'
import { FooterFilterSetter } from '../common/FooterFilterSetter'
import type { TreeNode } from '@formivue-design/core'
import { footerFieldOptions } from '../common/array-footer'
import type { ISchema } from '@formivue/json-schema'

function groupedSwitch(): ISchema {
  return {
    type: 'boolean',
    'x-decorator': 'FormItem',
    'x-component': 'Switch',
    'x-reactions': (field) => {
      field.setDisplay(
        field.form.values['x-component-props']?.footerGroupBy
          ? 'visible'
          : 'hidden',
      )
    },
  }
}

// ArrayTable maison (vue-ui) : le rendu est celui de la Table sémantique —
// les props antd (bordered/showHeader/sticky/tableLayout/size) disparaissent.
// Column : title/align/width réels de la Table maison.
// Addition : method/defaultValue consommés par ArrayBase.Addition.
export const ArrayTable: ISchema & {
  Addition?: ISchema
  Column?: ISchema
} = {
  type: 'object',
  properties: {
    resizable: {
      type: 'boolean',
      'x-component': 'Switch',
      'x-decorator': 'FormItem',
    },
    groupRows: groupedSwitch(),
    footerFilter: {
      'x-decorator': 'FormItem',
      'x-reactions': (field, { $node }: { $node?: TreeNode }) => {
        const options = footerFieldOptions($node)
        field.setComponent(FooterFilterSetter, { options })
        field.setDisplay(options.length || field.value ? 'visible' : 'hidden')
      },
    },
    footerTotalSource: {
      type: 'string',
      'x-reactions': (field) => {
        field.setComponent(FooterTotalSourceSetter)
        field.setDisplay(
          field.form.values['x-component-props']?.footerGroupBy
            ? 'visible'
            : 'hidden',
        )
      },
    },
    footerDistributeRounding: groupedSwitch(),
    footerRoundingDistribution: {
      'x-reactions': (field) => {
        const props = field.form.values['x-component-props']
        field.setComponent(FooterRoundingDistributionSetter)
        field.setDisplay(
          props?.footerGroupBy && props.footerDistributeRounding
            ? 'visible'
            : 'hidden',
        )
      },
    },
    footerShowAdjustment: groupedSwitch(),
    footerGroupBy: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      'x-reactions': (field, { $node }: { $node?: TreeNode }) => {
        const options = footerFieldOptions($node)
        field.setDataSource([
          {
            label:
              $node?.getMessage(
                'settings.x-component-props.footerGroupBy.placeholder',
              ) ?? 'No subtotals',
            value: '',
          },
          ...options,
        ])
        field.setDisplay(options.length ? 'visible' : 'hidden')
      },
    },
  },
}

const Column: ISchema = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
    align: {
      type: 'string',
      enum: ['left', 'right', 'center'],
      'x-decorator': 'FormItem',
      'x-component': 'Radio.Group',
      'x-component-props': {
        defaultValue: 'left',
        optionType: 'button',
      },
    },
    width: {
      type: 'number',
      'x-decorator': 'FormItem',
      'x-component': 'NumberPicker',
    },
  },
}

const Addition: ISchema = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
    method: {
      type: 'string',
      enum: ['push', 'unshift'],
      'x-decorator': 'FormItem',
      'x-component': 'Radio.Group',
      'x-component-props': {
        defaultValue: 'push',
        optionType: 'button',
      },
    },
    defaultValue: {
      'x-decorator': 'FormItem',
      'x-component': 'ValueInput',
      'x-component-props': { include: ['JSON', 'EXPRESSION'] },
    },
  },
}

ArrayTable.Column = Column
ArrayTable.Addition = Addition
