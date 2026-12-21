## Load the editor when needed

`RichTextMaterials` provides the component to register under `RichText`. `richTextRuntime` wraps that map for the extension registry. The component loads the Tiptap editor on demand. A correct canvas preview therefore does not exercise editor loading in the published application.

For direct usage provide `value` and handle `change` to keep the updated string. Connect `focus` and `blur` to field events if validation depends on leaving the control. Also test clearing the value and resetting the form.

## Understand the rendered content

Shared processing preserves a limited set of tags and attributes. Links must be parseable and use HTTP, HTTPS or `mailto`. A string without meaningful text can produce empty HTML. To diagnose a paste discrepancy, compare text and normalized HTML in a browser with a DOM.
