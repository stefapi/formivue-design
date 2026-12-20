# Which form is running?

Run `pnpm start:playground` from the repository root and open the [travel request](http://127.0.0.1:3004/?demo=business&bundle=business). The canvas, the file selected in the data model and the version running in Preview can differ. The top bar identifies the running version.

## Compare a saved version with a draft

1. Start with **Designer**. Change a field title on the canvas, then click **Preview**. You can see the change before saving or generating any files.
2. Select **Variant · Madrid**. The first card shows the mission budget. In a fresh workspace, Nora's trip costs €720.
3. Choose **Draft · Madrid**. Six nights bring the total to €1,440. The saved variant still shows €720 when you switch back.
4. Choose **Designer** to see your edited title. Editing the canvas also returns the preview to Designer.

Changing the destination inside a running form exercises its [rules and reactions](./reactions.md). Choosing a different version loads another form. To compare translations while retaining input, use [Form language](./document-languages.md).

## Diagnose an unexpected result

| Symptom                                         | What to check                                                                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| The preview opens on an older layout            | Read **Now previewing**. Select **Designer** for the current canvas. **Base JSON** is the project's stored definition.                  |
| A change to `data.json` is missing              | Select the corresponding draft and use **Reload this source** after editing it. Opening a file for editing does not activate it.        |
| A malformed draft leaves the old form visible   | Correct the reported error. The last working form stays mounted until the new documents compile.                                        |
| The preview returns to Designer after reopening | The choice of source belongs to the current session. Select the saved variant or draft again.                                           |
| A rule or button still behaves as before        | Apply the change in its editor. Check enabled actions and available handlers. The version picker does not apply pending business edits. |

Download [the project archive](./designer.md#understand-project-files) to resume editing elsewhere. Use **Export canvas** to capture the current canvas even while testing another source.

## Add a snapshot selector to a Vue host

Install `@formivue-design/data-model` and Vue 3.5. In a component's setup, connect the following code to a project populated by your host. It handles the document side of the selector. Render your live canvas whenever `preview.document.value` is empty.

```ts
import { onUnmounted, ref } from 'vue'
import {
  useDocumentPreview,
  useDocumentProject,
} from '@formivue-design/data-model'

const preview = useDocumentPreview()
const project = useDocumentProject({
  documentOptions: {},
  explicitPreviewOnly: true,
  applyPreview: preview.apply,
})
const activeId = ref('canvas')
const error = ref('')

function show(id: string) {
  try {
    if (id === 'canvas') {
      preview.clear()
    } else {
      const source = project.previewSources.value.find((item) => item.id === id)
      if (!source) throw new Error(id)
      preview.replace(source.read())
    }
    activeId.value = id
    error.value = ''
  } catch (cause) {
    error.value = String(cause)
  }
}

onUnmounted(preview.clear)
```

List `project.previewSources.value` alongside a separate canvas choice. Bind the selection to `activeId`, display `error` and call `show('canvas')` when the serialized canvas changes. The playground skips automatic restoration of the applied preview. If your host also offers **Apply to preview**, update the active label when that operation succeeds.

Use `replace` for a deliberate source switch. For updates within the same definition, `apply` can reuse the session and report conflicting paths. Register the same component contracts for the project and the preview when using [extensions](./extensions.md).
