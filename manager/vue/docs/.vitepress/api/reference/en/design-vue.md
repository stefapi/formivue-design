## Mount panels in the right context

`Designer` provides the engine to descendants. Place workspaces under this provider and the canvas inside the intended workspace. `useDesigner` returns the shared engine. `useWorkspace` identifies the current document and `useOperation` exposes its tree and selection. Call these functions during `setup` when injection is available.

`ComponentTreeWidget` resolves canvas components from the supplied registry. An item visible in the palette but blank after dropping may be absent from this registry. Verify the design component key, then separately check its rendering key in `Materials`.

## Distinguish selection from rendering

`useTreeNode` identifies the node being rendered. `useSelectedNode` concerns the user’s selection. Use the former in a canvas component and the latter in a settings panel. Handle an empty selection on opening. For a whole-document export button, start with `useTree`.
