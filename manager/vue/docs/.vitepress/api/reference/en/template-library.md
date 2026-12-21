## Prepare gallery links

`TemplateLibrary` requires `templates` and `href`. It builds one card per entry and calls the link function with the complete template. Return a stable URL built from its encoded identifier. The link opens in a new tab, so the destination must load the project without relying on the gallery’s in-memory state.

`title` and `description` customize the dialog. Card titles come from the entries. To localize the entire gallery, also pass a translation callback to `projectTemplates` and rebuild the list when language changes.

## Open a template without overwriting a case

On route entry, look up the template by `id` and create a separate editing session. Offer a return to the gallery for unknown identifiers. Distinguish new project initialization from existing project restoration to preserve edits across reloads.
