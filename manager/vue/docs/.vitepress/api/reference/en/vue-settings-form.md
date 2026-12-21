## How a setting reaches the canvas

`SettingsForm` reads the selected node from the designer context. Its settings schema determines visible fields and `components` maps editor names to Vue components. To add a property, declare its node path, register the editor and verify that the change reaches `node.props`.

`profile` filters displayed settings. If a registered editor is missing, compare profiles and then the section conditions for that node kind. Hiding a setting does not remove a previously stored value. Inspect the JSON when a style seems to persist.

## Install an optional editor

`provideCodeEditor` installs an extension on one Vue app. `useCodeEditor` retrieves the extension for the current app and can return `null`. `getEditorLoader` exposes the shared loader. Provide an input mode without Monaco so the panel remains usable in lightweight configurations, and test both configurations.
