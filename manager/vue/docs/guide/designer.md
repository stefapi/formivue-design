# Designer and templates

Run `pnpm start:playground` and open the template gallery. To open a sample directly, append a query below to `http://127.0.0.1:3004/`.

| Project        | Query            | Rule to test                           |
| -------------- | ---------------- | -------------------------------------- |
| Leave request  | `?demo=leave`    | Substitute from 5 working days         |
| Expense report | `?demo=expenses` | Justification from €100                |
| Quality audit  | `?demo=audit`    | Corrective action from 1 nonconformity |

## Test an expense report

1. Open `?demo=expenses`. Select the amount field and inspect its validation settings.
2. In preview, enter 99, then 100. Check when the justification becomes required.
3. Repeat in the [engine demo](./demos.md). Both demos use the projects from `@formivue-design/templates`. The gallery component lives in `@formivue-design/template-library`.

## Edit the canvas

Open `?mode=advanced&bundle=standard`. Search the palette by name or synonym. Preview a control and double-click to insert it. Favorites and recent items help you reuse controls. Select a node to see its settings grouped by category.

Use `?demo=business` to try rules, connectors and workflow simulation with the Business or Full [profile](./extensions.md). Explore variants with `?demo=variants` and live documents with `?mode=live-documents`.

[Edit an order in the tree and in JSON](./structure-editor.md) with `?demo=structures`. Compare local POST formats in Business or Full.

## Business tools

In Business and Full, the **Business** section of the left sidebar groups rules, the simulator, connectors and workflow. On mobile, open **Components** to reveal the sidebar. Badges count configured rules, connectors and workflow steps.

Select **Add a component** to start on an empty canvas. The studio menu contains language, extension profile and trusted JavaScript settings.

## Choose an export

Keep a project archive to resume editing with its associated documents. Use `formivue-schema.json` for [rendering](./json-schema.md#render-a-designer-export). It contains layout and schema. Register the required components and configure business rules separately in the host application.

For external files, follow the [restricted import procedure](./json-schema.md#import-documents).
