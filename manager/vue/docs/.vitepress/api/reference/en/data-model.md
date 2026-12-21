## Draft, preview and archive

`useDocumentProject` distinguishes the selected model, editable text and applied documents. `useDocumentProject.choose` changes selection. `useDocumentProject.edit` preserves modified text even during incomplete JSON input. Apply the draft to make the new definition usable or restore it with `useDocumentProject.resetDraft`.

`useDocumentPreview.apply` compares the active definition with the incoming documents. When only data changes, the current session receives `replaceData` and can report conflicts. If the definition changes, preview builds another session. Avoid retaining the old form indefinitely in an adjacent panel.

`useDocumentPreview.applyTranslations` reuses data exported from the current session while applying translations. If an edit is still invalid, fix it before replacing the preview. `useDocumentPreview.clear` releases the active session when the panel closes.

## Resume a project

`stringifyDocumentProject` takes the canvas and editing state. Use `parseDocumentProject` to check format and version before replacing an open project. Supply validators for business extensions in the project. For a data entry screen, ship the exported variant without transporting drafts.
