## Add the field and its settings

`richTextDesigner` combines the canvas component, settings section and palette source. Add the extension to the designer registry. When assembling entries manually, include `RichTextDesignerComponents` and `RichTextSettingsSections`. The name `RichText` activates its settings section.

Settings are stored under `x-component-props`. `toolbar` controls toolbar visibility and `toolbarItems` its contents. `minHeight` affects rendering. `showCount` and `maxLength` concern input. Inspect these keys in exported JSON to distinguish a missing setting from a component loading issue.

## Check display modes

Use the canvas to configure the control. Mount the rich text registry in the runtime app to test editing. Enter a paragraph containing a link, save and reopen the document in display mode. Verify the text and formatting after that round trip.
