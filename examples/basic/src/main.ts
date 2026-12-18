/// <reference types="vite/client" />

import { Button } from '@formivue-design/vue-ui'
import { createStudioActions, studioViews } from '../../shared/studio'
import { syncDesignerLanguage } from '../../shared/designer-language'
import { createApp, defineComponent, h } from 'vue'
import {
  Designer,
  IconWidget,
  Workbench,
  ViewPanel,
  DesignerToolsWidget,
  ViewToolsWidget,
  OutlineTreeWidget,
  ResourceWidget,
  StudioPanel,
  CompositePanel,
  WorkspacePanel,
  ToolbarPanel,
  ViewportPanel,
  SettingsPanel,
  HistoryWidget,
} from '@formivue-design/vue'
import { SettingsForm, MonacoInput } from '@formivue-design/vue-settings-form'
import {
  createDesigner,
  createResource,
  createBehavior,
  GlobalRegistry,
} from '@formivue-design/core'
import { Content } from './content'
import './styles.css'

const RootBehavior = createBehavior({
  name: 'Root',
  selector: 'Root',
  designerProps: {
    droppable: true,
  },
  designerLocales: {
    'en-US': {
      title: 'Root',
    },
    'fr-FR': {
      title: 'Racine',
    },
    'es-ES': {
      title: 'Raíz',
    },
  },
})

const InputBehavior = createBehavior({
  name: 'Input',
  selector: (node) =>
    node.componentName === 'Field' && node.props['x-component'] === 'Input',
  designerProps: {
    propsSchema: {
      type: 'object',
      $namespace: 'Field',
      properties: {
        'field-properties': {
          type: 'void',
          'x-component': 'CollapseItem',
          title: 'Field Properties',
          properties: {
            title: {
              type: 'string',
              'x-decorator': 'FormItem',
              'x-component': 'Input',
            },

            hidden: {
              type: 'boolean',
              'x-decorator': 'FormItem',
              'x-component': 'Switch',
            },
            default: {
              'x-decorator': 'FormItem',
              'x-component': 'ValueInput',
            },
            placeholder: {
              type: 'string',
              'x-decorator': 'FormItem',
              'x-component': 'Input',
            },
          },
        },

        'component-styles': {
          type: 'void',
          title: 'Style',
          'x-component': 'CollapseItem',
          properties: {
            'style.width': {
              type: 'string',
              'x-decorator': 'FormItem',
              'x-component': 'SizeInput',
            },
            'style.height': {
              type: 'string',
              'x-decorator': 'FormItem',
              'x-component': 'SizeInput',
            },
            'style.display': {
              'x-component': 'DisplayStyleSetter',
            },
            'style.background': {
              'x-component': 'BackgroundStyleSetter',
            },
            'style.boxShadow': {
              'x-component': 'BoxShadowStyleSetter',
            },
            'style.font': {
              'x-component': 'FontStyleSetter',
            },
            'style.margin': {
              'x-component': 'BoxStyleSetter',
            },
            'style.padding': {
              'x-component': 'BoxStyleSetter',
            },
            'style.borderRadius': {
              'x-component': 'BorderRadiusStyleSetter',
            },
            'style.border': {
              'x-component': 'BorderStyleSetter',
            },
          },
        },
      },
    },
  },
  designerLocales: {
    'en-US': {
      title: 'Input',
      settings: {
        title: 'Title',
        placeholder: 'Placeholder',
        hidden: 'Hidden',
        default: 'Default Value',
        style: {
          width: 'Width',
          height: 'Height',
          display: 'Display',
          background: 'Background',
          boxShadow: 'Box Shadow',
          font: 'Font',
          margin: 'Margin',
          padding: 'Padding',
          borderRadius: 'Border Radius',
          border: 'Border',
        },
      },
    },
    'fr-FR': {
      title: 'Champ de saisie',
      settings: {
        title: 'Titre',
        placeholder: 'Texte indicatif',
        hidden: 'Masqué',
        default: 'Valeur par défaut',
        style: {
          width: 'Largeur',
          height: 'Hauteur',
          display: 'Affichage',
          background: 'Arrière-plan',
          boxShadow: 'Ombre portée',
          font: 'Police',
          margin: 'Marge externe',
          padding: 'Marge interne',
          borderRadius: 'Rayon des coins',
          border: 'Bordure',
        },
      },
    },
    'es-ES': {
      title: 'Campo de entrada',
      settings: {
        title: 'Título',
        placeholder: 'Texto de ayuda',
        hidden: 'Oculto',
        default: 'Valor predeterminado',
        style: {
          width: 'Ancho',
          height: 'Alto',
          display: 'Visualización',
          background: 'Fondo',
          boxShadow: 'Sombra de caja',
          font: 'Fuente',
          margin: 'Margen externo',
          padding: 'Espaciado interno',
          borderRadius: 'Radio de los bordes',
          border: 'Borde',
        },
      },
    },
  },
})

const CardBehavior = createBehavior({
  name: 'Card',
  selector: 'Card',
  designerProps: {
    droppable: true,
    resizable: {
      width(node, element) {
        const width = Number(
          node.props?.style?.width ?? element.getBoundingClientRect().width,
        )
        return {
          plus: () => {
            node.props = node.props || {}
            node.props.style = node.props.style || {}
            node.props.style.width = width + 10
          },
          minus: () => {
            node.props = node.props || {}
            node.props.style = node.props.style || {}
            node.props.style.width = width - 10
          },
        }
      },
      height(node, element) {
        const height = Number(
          node.props?.style?.height ?? element.getBoundingClientRect().height,
        )
        return {
          plus: () => {
            node.props = node.props || {}
            node.props.style = node.props.style || {}
            node.props.style.height = height + 10
          },
          minus: () => {
            node.props = node.props || {}
            node.props.style = node.props.style || {}
            node.props.style.height = height - 10
          },
        }
      },
    },
    translatable: {
      x(node, element, diffX) {
        const left =
          parseInt(node.props?.style?.left ?? element?.style.left) || 0
        const rect = element.getBoundingClientRect()
        return {
          translate: () => {
            node.props = node.props || {}
            node.props.style = node.props.style || {}
            node.props.style.position = 'absolute'
            node.props.style.width = rect.width
            node.props.style.height = rect.height
            node.props.style.left = left + parseInt(String(diffX)) + 'px'
          },
        }
      },
      y(node, element, diffY) {
        const top = parseInt(node.props?.style?.top ?? element?.style.top) || 0
        const rect = element.getBoundingClientRect()
        return {
          translate: () => {
            node.props = node.props || {}
            node.props.style = node.props.style || {}
            node.props.style.position = 'absolute'
            node.props.style.width = rect.width
            node.props.style.height = rect.height
            node.props.style.top = top + parseInt(String(diffY)) + 'px'
          },
        }
      },
    },
  },
  designerLocales: {
    'en-US': {
      title: 'Card',
    },
    'fr-FR': {
      title: 'Carte',
    },
    'es-ES': {
      title: 'Tarjeta',
    },
  },
})

GlobalRegistry.setDesignerBehaviors([RootBehavior, InputBehavior, CardBehavior])

const Input = createResource({
  title: {
    'en-US': 'Input',
    'fr-FR': 'Champ de saisie',
    'es-ES': 'Campo de entrada',
  },
  icon: 'InputSource',
  elements: [
    {
      componentName: 'Field',
      props: {
        title: 'Input',
        type: 'string',
        'x-decorator': 'FormItem',
        'x-component': 'Input',
      },
    },
  ],
})

const Card = createResource({
  title: {
    'en-US': 'Card',
    'fr-FR': 'Carte',
    'es-ES': 'Tarjeta',
  },
  icon: 'CardSource',
  elements: [
    {
      componentName: 'Card',
      props: {
        title: 'Card',
      },
    },
  ],
})

GlobalRegistry.registerDesignerLocales({
  'en-US': {
    sources: {
      Inputs: 'Inputs',
      Displays: 'Displays',
      Feedbacks: 'Feedbacks',
    },
  },
  'fr-FR': {
    sources: {
      Inputs: 'Entrées',
      Displays: 'Affichage',
      Feedbacks: 'Retours',
    },
  },
  'es-ES': {
    sources: {
      Inputs: 'Entradas',
      Displays: 'Presentación',
      Feedbacks: 'Retroalimentación',
    },
  },
})

const Logo = defineComponent({
  name: 'Logo',
  setup() {
    return () =>
      h(IconWidget, {
        infer: 'Logo',
        role: 'img',
        'aria-label': 'Formivue',
        style: { margin: '4px 8px', height: '30px', width: '121px' },
      })
  },
})

const engine = createDesigner()
const Actions = createStudioActions(
  Button,
  'basic',
  ['index'],
  (id) => engine.workbench.ensureWorkspace({ id }).operation.tree,
)
const App = defineComponent({
  name: 'BasicExampleApp',
  setup() {
    return () =>
      h(Designer, { engine } as any, {
        default: () =>
          h(Workbench, null, {
            default: () =>
              h(StudioPanel, null, {
                logo: () => h(Logo),
                actions: () => h(Actions),
                default: () => [
                  h(CompositePanel, null, {
                    default: () => [
                      h(
                        CompositePanel.Item,
                        { title: 'panels.Component', icon: 'Component' },
                        {
                          default: () => [
                            h(ResourceWidget, {
                              title: 'sources.Inputs',
                              sources: [Input, Card],
                            }),
                            h(ResourceWidget, {
                              title: 'sources.Displays',
                              sources: [Input, Card],
                            }),
                            h(ResourceWidget, {
                              title: 'sources.Feedbacks',
                              sources: [Input, Card],
                            }),
                          ],
                        },
                      ),
                      h(
                        CompositePanel.Item,
                        { title: 'panels.OutlinedTree', icon: 'Outline' },
                        { default: () => h(OutlineTreeWidget) },
                      ),
                      h(
                        CompositePanel.Item,
                        { title: 'panels.History', icon: 'History' },
                        { default: () => h(HistoryWidget) },
                      ),
                    ],
                  }),
                  h(WorkspacePanel, null, {
                    default: () => [
                      h(ToolbarPanel, null, {
                        default: () => [
                          h(DesignerToolsWidget),
                          h(ViewToolsWidget),
                        ],
                      }),
                      h(ViewportPanel, null, {
                        default: () => [
                          h(
                            ViewPanel,
                            { type: 'FORMIVUEDESIGN' },
                            {
                              default: () => h(Content),
                            },
                          ),
                          ...studioViews(ViewPanel, MonacoInput),
                        ],
                      }),
                    ],
                  }),
                  h(
                    SettingsPanel,
                    { title: 'panels.PropertySettings' },
                    {
                      default: () => h(SettingsForm),
                    },
                  ),
                ],
              }),
          }),
      })
  },
})

syncDesignerLanguage(GlobalRegistry, [
  'Formivue · Basic designer',
  'Formivue · Designer simple',
  'Formivue · Diseñador básico',
])

createApp(App).mount('#root')
