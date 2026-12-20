# Profiles and extensions

In the [designer](./designer.md), `bundle` selects extensions, `mode` opens a workspace and `profile` controls which properties are visible. Try `?mode=advanced&bundle=standard&profile=business` to keep six advanced families and simplify the settings panel.

| Profile  | Query              | Available features                                                                             |
| -------- | ------------------ | ---------------------------------------------------------------------------------------------- |
| Light    | `?bundle=light`    | Standard Formivue controls                                                                     |
| Standard | `?bundle=standard` | Light + selection, inputs, display, data, navigation and actions                               |
| Business | `?bundle=business` | Standard + flow, signature, media, address, editable rich text, rules, connectors and workflow |
| Full     | `?bundle=full`     | Business + 20 charts and Monaco                                                                |

[Edit an order in the tree and in JSON](./structure-editor.md) with `?demo=structures`. Compare local POST formats in Business or Full.

[Component reactions](./reactions.md) explains how to open the visual editor in Business and Full and run reactions from an exported schema.

Standard adds button groups and the advanced editor. Use Business or Full for the [travel request with actions](./actions.md).

Light supports Button, Submit and Reset with basic settings. Standard adds ButtonGroup, DropdownButton and ActionBar. The [business tools](./business.md) require Business or Full. When diagnosing a missing control, check both `bundle` and the settings filter. Use `profile=developer` for the visual reaction editor. A visible command still requires a runtime handler.

## Register selected controls

Use matching families from `@formivue-design/shadcn-advanced-designer` and `@formivue-design/shadcn-advanced-runtime`. For a questionnaire containing an autocomplete field, register the step and the input with the standard renderer.

```bash
npm install vue@^3.5.0 @formivue/core @formivue/vue @formivue-design/formivue-runtime @formivue-design/shadcn-advanced-runtime
```

```ts
import { createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { AdvancedMaterials as flow } from '@formivue-design/shadcn-advanced-runtime/flow'
import { AdvancedMaterials as inputs } from '@formivue-design/shadcn-advanced-runtime/inputs'

const { SchemaField } = createSchemaField({
  components: { ...Materials, ...flow, ...inputs },
})
```

| Subpath       | Schema components                                                                             |
| ------------- | --------------------------------------------------------------------------------------------- |
| `/selection`  | Combobox, ToggleGroup, TreeTransfer, TableTransfer, MultiDatePicker, ColorPicker              |
| `/inputs`     | TagsInput, InputOTP, AutoComplete, Mentions, RangeSlider                                      |
| `/display`    | Avatar, Badge, HoverCard, Descriptions, Timeline, Result, Statistic, Progress, QRCode         |
| `/data`       | DataTable, Matrix, MatrixTable                                                                |
| `/navigation` | Calendar, Tour, Carousel, CarouselSlide, Resizable, ResizablePanel, ScrollArea, Sheet, Drawer |
| `/flow`       | Questionnaire, QuestionnaireStep, Stepper, StepperStep                                        |
| `/signature`  | Signature                                                                                     |
| `/media`      | MediaUpload                                                                                   |
| `/location`   | Address                                                                                       |

For existing forms, check each `x-component` including children against the target registry. Test a JSON round trip in preview and in the [renderer](./json-schema.md#render-a-designer-export) before switching profiles.

## Optional packages

- `@formivue-design/code-editor` provides Monaco, Babel and Prettier. Other profiles use a text editor.
- `@formivue-design/rich-text-runtime` and `@formivue-design/rich-text-designer` provide Tiptap editing.
- `@formivue-design/charts-runtime` and `@formivue-design/charts-designer` add charts. Advanced controls can run without Unovis. Choose `/classic`, `/network` or `/maps` to match the charts in your schema.
- `@formivue/workflow` runs workflows. `@formivue-design/workflow-builder` adds the visual editor.

## Tiptap toolbar

In Business or Full, select **Rich text** and enable **Formatting toolbar**. Choose **Toolbar buttons** and open Preview. Hiding the toolbar preserves your selection. These options control button visibility. Keyboard shortcuts and existing formatting remain available.

```json
{
  "x-component": "RichText",
  "x-component-props": {
    "toolbar": true,
    "toolbarItems": ["bold", "italic", "h2", "bulletList", "undo", "redo"]
  }
}
```

Omit `toolbarItems` to show all 14 buttons. An empty list hides the toolbar. Supported keys — `bold`, `italic`, `underline`, `strike`, `h2`, `h3`, `bulletList`, `orderedList`, `blockquote`, `link`, `unlink`, `undo`, `redo`, `clear`.

## Isolated builds

The interactive selector loads extensions on demand. To exclude other profiles from a distribution, use a fixed build. It ignores `bundle` and writes to `profiles/<profile>/dist` under `examples/designer-playground`.

```bash
pnpm build
pnpm build:profiles
pnpm size:profiles
```
