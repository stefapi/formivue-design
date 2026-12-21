## Two entry points for a preview

`Sandbox` creates an iframe from the designer context. `cssAssets` and `jsAssets` identify files the frame loads. `scope` carries information such as the preview language. The parent component mounts the frame. The script loaded inside that frame mounts its contents.

Run `renderSandboxContent` in the preview script. Its callback receives the context also available through `useSandboxScope` and returns the Vue node to display. Calling it again unmounts the previous preview app. For an empty frame, check asset resolution and then execution of the inner entry point.

## Shared context

`useSandbox` prepares an iframe ref during `setup`. The frame and parent share an origin and references to the engine and workspace. Reserve this mechanism for assets controlled by the app. A script loaded in the frame can affect the same document as the designer.
