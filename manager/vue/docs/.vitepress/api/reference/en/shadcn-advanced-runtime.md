## Register controls in the right place

`AdvancedMaterials` collects runtime components. Each family subpath provides a corresponding map. If you use `inputs` and `flow`, import both maps under different aliases and combine them with standard controls when creating `SchemaField`. Check name collisions before merging.

`AddressProvidersKey` lets the application supply address services. Keep functions and transport configuration in the host. Check manual entry first and then suggestion selection, comparing the stored object with the schema expected by the connector.

## Commands and rich content

`ActionBar`, `ButtonGroup` and `DropdownButton` display configured commands. Supply the action engine and required handlers for a click to produce an effect. For editable rich content, use `@formivue-design/rich-text-runtime` and check which component is registered as `RichText` after composition.
