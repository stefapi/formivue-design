# @formivue-design/action-builder

Edit click actions on Formivue buttons with a searchable tree, a contextual inspector and a local draft. The editor never executes a command. The form host supplies runtime capabilities separately.

## Installation

```sh
npm install @formivue-design/action-builder vue@^3.5.0
```

The example imports `@formivue-design/vue-settings-form` directly. To run it, declare this package in your application as well.

```sh
npm install @formivue-design/vue-settings-form
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/formivue-setters`, `@formivue-design/structure-editor`, `@formivue-design/vue-settings-form`, `@formivue/actions`, `@formivue/shared`.

## Settings panel

Import the stylesheet once and register the component in the settings panel. Keep any existing property editors in the same map.

```ts
import { h } from 'vue'
import { SettingsForm } from '@formivue-design/vue-settings-form'
import { ActionBuilder } from '@formivue-design/action-builder'
import '@formivue-design/action-builder/styles.css'

export const panel = () => h(SettingsForm, { components: { ActionBuilder } })
```

Mount the panel inside a Designer workspace. Select Button, Submit or Reset with a click action. Open **Actions → Advanced actions**. Apply or cancel pending simple edits before switching. Without this registration, the panel retains its simple editor.

- Select the root or a group to add a command, sequence, condition, parallel group, error handler or stop.
- Choose a field and compare it with a typed constant. Add steps to **If true** and optionally to **Otherwise**. A try block requires at least one step and an error or cleanup branch.
- Use the tree menu, keyboard or drag and drop to move and duplicate steps. Moves preserve IDs. Copies receive new IDs throughout the subtree.
- **Apply actions** publishes one validated document. **Cancel** discards the entire draft. If the original document changes, reopen the editor to use the new version.

## Standalone use

`ActionBuilder` expects a version 1 `document` with `events.click`, an array of `fields` with unique `path`, `label` and schema `type`, and an optional `locale` (English, French or Spanish). Handle `apply` and `cancel` to close the editor. Set `conflict` when the host revision changes. Mount a fresh editor for the next document.

`createActionSession(document, { fields, locale })` exposes the projected `root`, local `draft`, `valid` flag and last valid `document`. Use `add(parentId, kind)` and `dispatch(command)` with tree IDs. Call `refresh()` after the field catalog changes. Only publish when validation succeeds. Other events, concurrency policy, unsupported commands and custom expressions are preserved. The runtime host must authorize the commands and supply a field reader for conditions.

## Expressions and previous results

Switch a comparison, field assignment or state change to expression mode to select variables or compose a formula. Use `form.patch` for multiple assignments. For existing connector, host or reusable action calls, edit the named inputs in the inspector. Approval and rejection comments expect text.

Pass `sources` to `ActionBuilder` or `actionSources` to `SettingsForm` to describe application data. For example, supply `[{ scope: 'results', path: 'quote.data.total', type: 'number', label: 'Quoted total' }]` for a step named `quote`. The catalog supplies design-time types only. Register runtime handlers and the authorized variable reader separately.

Only preceding steps guaranteed to have run are offered. Moving a consumer before its producer blocks publication. Duplicating a group rewrites references between the copied steps and preserves references to outside producers.

## Connector steps and repeated clicks

Select **On click** to choose how repeated clicks are handled. The default ignores additional clicks during execution. You can also restart, queue or run concurrently.

Pass `connectors` to the builder or `actionConnectors` to `SettingsForm` to enable **Run a connector**. Each choice contains only `id`, `name`, `method`, destination `field`, output `kind` and a list of overridable parameter names in `parameters`. Use `connectorParameters(item)` from `@formivue/actions/connectors` to build this list. The inspector offers declared parameters, and a later step can select the mapped scalar result. The host must register the connector runtime separately.

## Reactions and rules

Declare callable IDs in each field's `reactions` list. Select **Run a reaction** to choose a field and entry. The settings panel derives these IDs from manual and mixed reaction entries.

Pass enabled rules as `rules` to the builder or `actionRules` to `SettingsForm` using an array of `{ id, name }`. Choose **Evaluate a rule** to inspect its outcome or **Apply a rule** to update fields. Select the previous step's `data.matched` result in a condition to branch on the outcome.

## Workflow and page choices

Pass human steps as `actionWorkflow` on SettingsForm, with an `id`, `name` and
`role` per entry. The panel discovers pages in the enclosing Stepper or
Questionnaire. Standalone ActionBuilder hosts supply `workflow` and `pages`
directly. Page choices use `id` and `name`. The runtime checks the active route,
identity and permissions on every invocation.

## Application extensions

Use `hostActionCatalog(extensions)` from `@formivue/actions` to prepare a
serializable list. Supply it as `actionHost` on SettingsForm or `host` on
ActionBuilder. The list controls the choices in **Notify the app** and
**Call the app**. Each input has a scalar type and accepts an expression.
A call can provide named outputs for subsequent steps. A notification
provides no data. Passing an empty list disables these choices and flags
existing references as unavailable.

Register the executable handlers separately with `registerHostActions` on
the session registry. Changing the designer catalog never grants runtime
permission.

## Confirmation and user messages

Choose **Ask for confirmation** before a sensitive step in a sequence.
**Show a notification** offers information, success, warning and error
styles. Both editors require a plain text message and provide an inert
preview. Put success messages after the operation and failure messages in
the error branch. Declining a question skips the ordinary continuation.
Parallel siblings are independent, so put the question before the parallel
group when it must guard the entire group.

## Global actions

Mount `GlobalActionManager` with a `library`, an editor `context` and a list
of `usages`. For each local call site supply the node ID as `nodeId`, its
display `label`, the `event` and the referenced `action` ID. Use
`actionCalls(steps)` from `@formivue/actions` to enumerate nested calls.
The manager follows indirect references, blocks deletion while in use and
excludes recursive choices.

Handle `apply` by replacing the form's `x-action-library` in one history
operation. Use `navigate` to select the calling node and `editing` to guard
against closing an active draft. Pass `library.actions` as `globals` to a
standalone ActionBuilder. The settings panel reads the root library directly.

## Editing JSON

In **Advanced actions**, select **JSON** to edit the button's entire
`x-actions` document. Keep the click event for the visual tree. Other events
remain in the document. The global manager offers the full library as JSON
and a separate steps array when editing one definition.

Invalid text stays local. Restore the last accepted JSON or fix the error
before applying. To rename a step and update its result references together,
change **Identifier** in the visual inspector. When editing raw JSON, change
the references in the same draft.

Both components accept an optional `loadMonaco` function from the structure
editor API. By default they use the installed code editor extension when
available. The plain text editor remains usable if loading fails.

## Simulation

Select **Simulation** for a valid draft. Pick an event and edit the generated
scenario using fictitious data. **Simulate** runs the sequence in isolation
without applying changes to the designer or contacting a service. Inspect
each step, branch, diagnostic and field change. The optional display of
numeric and boolean changes is intended for synthetic values only.

Use **Replay offline** to start again from the same snapshot. Editing the
scenario clears the previous result. Each event keeps a separate scenario
draft until you close the action editor.

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/action-builder) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/action-builder) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
