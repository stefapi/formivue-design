## Where to create the form

`FormProvider` exposes the instance to all descendants in its subtree. Create it once in `setup` so fields and feedback survive subsequent renders. This package’s `createForm` applies `markRaw`. The factory in `@formivue/core` also works when you keep the instance outside a reactive Vue object.

`useForm` returns a Vue ref. In script use `formRef.value`. The `FormConsumer` slot receives the model directly under `form`. When leaving a step, `retain` prevents the provider from automatically unmounting a shared model. The host then owns final cleanup.

## Connect schemas to controls

`createSchemaField` accepts a component map. Keys must match `x-component` and `x-decorator` names including case. Reuse the returned `SchemaField` with different data by giving each rendering its own provider. If a value exists without a visible control, check the registry and then the field’s display mode.

`connect` composes adapters around a Vue control. Use `mapProps` to translate field properties into the control’s vocabulary, for example its option source. `mapReadPretty` supplies the display component. Test it with an empty value and with a value whose label differs from the stored code.

`useField` exposes the active model and `useFieldSchema` its definition. In repeated controls, read these refs when the action occurs. An address captured on mount can identify another row after a move. Wrap a component reading observable state during render with `observer` from `@formivue/reactive-vue`.
