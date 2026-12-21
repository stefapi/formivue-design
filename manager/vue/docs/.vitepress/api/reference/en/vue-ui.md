## Use a control without a form engine

The Vue primitives work directly in a host component. `Button` receives its label in the default slot. Use `type` for the visual variant and `size` for sizing. The host supplies the click handler and remains responsible for disabling commands while saving.

`FormLayout` provides presentation settings to descendants. `FormItemBase` presents a label and its control together. Values and validation rules remain in the application. For automatic schema binding use the adapters in `@formivue-design/formivue-runtime`.

## Inject the transport

`HttpTransportKey` supplies a transport per application or subtree. `useHttpTransport` can return `undefined` when no ancestor provided one. For a local preview, inject a simulated response and check that the control also handles an absent transport before enabling remote search.
