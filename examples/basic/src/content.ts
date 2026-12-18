import { ComponentTreeWidget, useTreeNode } from '@formivue-design/vue'
import { observer } from '@formivue/reactive-vue'
import { createCanvas } from '../../shared/canvas'

export const Content = createCanvas(ComponentTreeWidget, useTreeNode, observer)
