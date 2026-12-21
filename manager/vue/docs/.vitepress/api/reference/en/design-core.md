## Organize a design session

`createDesigner` builds an engine with the designer’s drivers, effects and shortcuts. Keep that instance for the session. With several documents open, identify the intended workspace first. `engine.getCurrentTree` reads the active workspace at call time. For a deferred save, capture the intended tree before switching tabs.

`TreeNode` separates stable identity `id`, node kind `componentName` and settings `props`. Two fields may display “City” without sharing an ID. Use `treeNode.findById` to recover a selection after a move. The business name in `props.name` determines a field’s export key.

## Edit and save

`treeNode.append` adds children to a container. `treeNode.insertBefore` and `treeNode.insertAfter` position siblings relative to the current node. Check that the container accepts the component, then edit settings with `treeNode.setProps`. Give a duplicate field a new identity and a name distinct from its siblings.

`treeNode.serialize` preserves the editable structure. Manage selection and history separately at workspace level if you need to restore them. Pass the tree to `transformToSchema` to deliver a form. For variants and drafts, use the archive from `@formivue-design/data-model`.
