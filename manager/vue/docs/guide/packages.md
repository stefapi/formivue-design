# Which packages do I need?

To render a canvas export, create a form with `@formivue/core`, register `Materials` from `@formivue-design/formivue-runtime` with `createSchemaField` from `@formivue/vue`, then pass the schema to `SchemaField`. See the [Vue example](./json-schema.md#render-a-designer-export).

For [three separate JSON files](./documents.md), add the transformer before rendering. To change the layout visually, add the designer in the authoring application. Each row describes a use case, including packages usually pulled in as dependencies.

## Engine and Vue bindings

| Package                                           | Usage                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [`@formivue/core`](./api/core.md)                 | Create and validate the form shared by fields with `createForm`.                                  |
| [`@formivue/vue`](./api/vue.md)                   | Provide the form with `FormProvider` and mount fields with [Vue components](./vue-components.md). |
| [`@formivue/json-schema`](./api/json-schema.md)   | Convert schema properties to field props with `Schema` and manage data with `createDataDocument`. |
| [`@formivue/validator`](./api/validator.md)       | Supply [formats and validation rules](./validation.md) to fields.                                 |
| [`@formivue/reactive`](./api/reactive.md)         | Track reads of observable state with `autorun` and group writes with `batch`.                     |
| [`@formivue/reactive-vue`](./api/reactive-vue.md) | Wrap a Vue component in `observer` to refresh it when observable fields change.                   |
| [`@formivue/path`](./api/path.md)                 | Match field addresses with `Path` in queries.                                                     |
| [`@formivue/shared`](./api/shared.md)             | Reuse the engine’s cloning and merging helpers.                                                   |
| [`@formivue/grid`](./api/grid.md)                 | Compute [grid columns](./utilities.md) from the available width.                                  |

## Automation

| Package                                                 | Usage                                                                                                                         |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`@formivue/flow`](./api/flow.md)                       | Call `createFormFlow(form, options)` to validate and navigate steps in one form.                                              |
| [`@formivue/rules`](./api/rules.md)                     | Run conditions and update target fields with `createRuleEngine`.                                                              |
| [`@formivue/rules-inspector`](./api/rules-inspector.md) | Collect rule traces in memory with `createRuleInspector` for debugging.                                                       |
| [`@formivue/connectors`](./api/connectors.md)           | Build a request with `connectorRequest`, send it through the host transport and map the response with `mapConnectorResponse`. |
| [`@formivue/workflow`](./api/workflow.md)               | Instantiate an approval process with `createWorkflow` and resume a snapshot with `restoreWorkflow`.                           |
| [`@formivue/actions`](./api/actions.md)                 | Run [button sequences](./actions.md) with the services provided by the host.                                                  |

## Designer and storage

| Package                                                                  | Usage                                                                                                  |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| [`@formivue-design/core`](./api/design-core.md)                          | Manage the canvas tree, selection and editing operations.                                              |
| [`@formivue-design/vue`](./api/design-vue.md)                            | Connect panels and widgets to the designer engine.                                                     |
| [`@formivue-design/shared`](./api/design-shared.md)                      | Share event and scrolling helpers across designer tools.                                               |
| [`@formivue-design/vue-ui`](./api/vue-ui.md)                             | Use standalone Vue controls such as `Button` and `Input` in panels.                                    |
| [`@formivue-design/vue-sandbox`](./api/vue-sandbox.md)                   | Provide a rendering scope with `Sandbox` and access it with `useSandboxScope`.                         |
| [`@formivue-design/vue-settings-form`](./api/vue-settings-form.md)       | Render the selected node’s settings with `SettingsForm`.                                               |
| [`@formivue-design/formivue-setters`](./api/formivue-setters.md)         | Supply specialized property editors to the settings form.                                              |
| [`@formivue-design/code-editor`](./api/code-editor.md)                   | Install `codeEditor` to provide Monaco editing.                                                        |
| [`@formivue-design/formivue-transformer`](./api/formivue-transformer.md) | Convert the tree with `transformToSchema` or `transformToFormDocuments` and compile documents for Vue. |
| [`@formivue-design/data-model`](./api/data-model.md)                     | Manage variants with `useDocumentProject` and save the project with `stringifyDocumentProject`.        |
| [`@formivue-design/structure-editor`](./api/structure-editor.md)         | Connect a document adapter to the [tree editor](./structure-editor.md).                                |
| [`@formivue-design/data-schema-editor`](./api/data-schema-editor.md)     | Edit constraints with `DataSchemaEditor` and sample values with `DataValuesEditor`.                    |
| [`@formivue-design/i18n-editor`](./api/i18n-editor.md)                   | Edit [localized text](./document-languages.md) with `QuickTranslationEditor`.                          |
| [`@formivue-design/templates`](./api/templates.md)                       | Generate sample projects with `projectTemplates()`.                                                    |
| [`@formivue-design/template-library`](./api/template-library.md)         | Present a project gallery with `TemplateLibrary`.                                                      |

## Business editors

| Package                                                            | Usage                                                                       |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| [`@formivue-design/action-builder`](./api/action-builder.md)       | Edit nested button sequences with `ActionBuilder`.                          |
| [`@formivue-design/rule-builder`](./api/rule-builder.md)           | Edit conditions and actions for the rule engine with `RuleBuilder`.         |
| [`@formivue-design/rule-debugger`](./api/rule-debugger.md)         | Inspect evaluations in `RuleDebugger` and test inputs in `ScenarioPanel`.   |
| [`@formivue-design/connector-builder`](./api/connector-builder.md) | Configure REST calls with `ConnectorBuilder` and test with `ConnectorTest`. |
| [`@formivue-design/workflow-builder`](./api/workflow-builder.md)   | Edit approval graphs and simulate decisions with `WorkflowSimulation`.      |

## Components and document contracts

| Package                                                                          | Usage                                                                          |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [`@formivue-design/formivue-vue`](./api/formivue-vue.md)                         | Add standard components and their settings to the canvas.                      |
| [`@formivue-design/formivue-runtime`](./api/formivue-runtime.md)                 | Register `Materials` for standard Vue rendering.                               |
| [`@formivue-design/shadcn-advanced-designer`](./api/shadcn-advanced-designer.md) | Add advanced controls to the palette.                                          |
| [`@formivue-design/shadcn-advanced-runtime`](./api/shadcn-advanced-runtime.md)   | Render advanced controls such as `ActionBar` and `Combobox`.                   |
| [`@formivue-design/data-schema-advanced`](./api/data-schema-advanced.md)         | Extend the transformer with `advancedDocumentContracts` for advanced controls. |
| [`@formivue-design/charts-designer`](./api/charts-designer.md)                   | Configure chart series on the canvas.                                          |
| [`@formivue-design/charts-runtime`](./api/charts-runtime.md)                     | Register `ChartMaterials` to render charts in Vue.                             |
| [`@formivue-design/data-schema-charts`](./api/data-schema-charts.md)             | Provide `chartDocumentContracts` to check chart bindings.                      |
| [`@formivue-design/rich-text-designer`](./api/rich-text-designer.md)             | Add the rich text field and its settings to the palette.                       |
| [`@formivue-design/rich-text-runtime`](./api/rich-text-runtime.md)               | Register `RichTextMaterials` to edit the field with Tiptap.                    |

For a chart, the designer supplies the palette, the contract checks the data source and the runtime resolves the component name. Keep the same [extensions](./extensions.md) enabled during export and rendering.
