## Design a configurable component

`createFieldSchema` assembles settings for a data field. The first argument supplies control-specific settings and the second supplies decorator settings. Use `createVoidFieldSchema` for a card or heading that must not introduce a value. These factories describe the property form shown to the designer.

For a setting such as an input hint, trace it from the editor to `x-component-props.placeholder`. Change the text, export the canvas and reload the serialized JSON. Then verify that the rendering registry contains the same control name.

## Check containers

`ArrayCards` and `ArrayTable` have a row template. Put input controls inside it and distinguish list commands from row commands. Test at least two rows with different values. An empty container cannot reveal field addressing or preservation of values after a move.
