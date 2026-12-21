## Assemble a consistent palette

`createAdvancedExtension` combines the requested families. Each component key needs a rendering counterpart and data contract. The factory checks these matches and duplicate names. For a tag input, start with the `inputs` family and add only other families required by the form.

`AdvancedDesignerComponents` exposes canvas components. `AdvancedSources` organizes insertable items. If an imported file opens a control absent from the palette, check its source group. If dropping it produces a blank space, check the design registry.

## Test a settings change

For a switch from single to multiple selection, compare the canvas setting, default value and data shape in each variant. An existing value may need migration to an array. Recompile with the family contracts before testing the published component.
