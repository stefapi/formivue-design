## Install the editor in an application

`codeEditor` is a Vue plugin. Install it before mounting the settings tree. It provides `MonacoInput` and the loader to descendants. A panel can call `useCodeEditor` from `@formivue-design/vue-settings-form` to detect its presence and show a plain text field when absent.

## Diagnose an empty panel

`setNpmCDNRegistry` configures an asset base and a path to the `vs` directory. For local hosting under `/editor-assets/monaco/vs`, pass `/editor-assets` and `monaco/vs` separately. `getNpmCDNRegistry` returns only the base. Check the full path requested by the loader in the browser.

The loader and its location are shared while the Vue provider belongs to one app. If two designers share a page, choose a common location before initializing them. Component availability in one app does not guarantee injection in the other.
