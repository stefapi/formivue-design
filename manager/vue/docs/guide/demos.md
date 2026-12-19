# Demos and playgrounds

From the repository root, use Node 24 and pnpm 10.15.1. Install once, then choose a command below.

```bash
pnpm install --frozen-lockfile
```

| Command                              | Default port | Try this                                              |
| ------------------------------------ | ------------ | ----------------------------------------------------- |
| `pnpm demo:playground`               | 5174         | Switch templates in **Designer form**                 |
| `pnpm start:playground`              | 3004         | Edit a [project](./designer.md) and export its schema |
| `pnpm start:charts`                  | 3005         | Filter 20 charts by family and search by title        |
| `pnpm start:basic`                   | 3000         | Edit a field and inspect the JSON                     |
| `pnpm start:multi-workspace`         | 3001         | Switch between two forms                              |
| `pnpm start:sandbox`                 | 3002         | Preview a canvas in an iframe                         |
| `pnpm start:sandbox-multi-workspace` | 3003         | Save both workspaces and reload                       |

Open the local URL printed by the command, for example `http://127.0.0.1:3004/`.

[Edit an order in the tree and in JSON](./structure-editor.md) with `?demo=structures`. Compare local POST formats in Business or Full.

## What gets saved?

In the four small studios, change a field title, save and reload in the same browser and origin. JSON export downloads the workspace trees. Use the main designer to export a renderable `{ form, schema }`.

In the engine demo, change the expense amount and switch templates. Returning to the expense report restores its values while the component stays mounted. In the chart gallery, switch to French and search for `boite a moustaches` to test accent-insensitive matching.

## VitePress

`pnpm demo:docs` serves the guides on port 5175. `pnpm demo:all` starts both the engine demo and the guides. Override the ports with `FORMIVUE_DEMO_PORT` and `FORMIVUE_DOCS_PORT`. Use `FORMIVUE_NO_BUILD=1` only when the packages are up to date.
