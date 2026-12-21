## Prepare the command

`parseActionDocument` checks sequence structure. `createActionRegistry` connects each command type to a host handler. A second registration of the same type is rejected. For a shared action, also load the library with `parseActionLibrary` and check that arguments match the declared inputs.

`createActionEngine` provides `check` and `dispatch`. Check availability for the displayed target, then pass the target, data reader and event payload when invoking it. Await the response and inspect its `status`. A refused or cancelled command can return a result without throwing.

## Handle a second click

`actionPolicies` controls concurrent calls for the same target. With the default `drop`, the second call receives `busy`. `queue` waits for earlier calls subject to the queue limit. `restart` requests cancellation. `parallel` permits overlap. For a search, forward the cancellation signal to the transport and check that a result is still current before writing.

`cancel` targets one invocation group. `dispose` cancels all engine work and prevents further execution. A request already received by a server may have taken effect. For order creation, also guard against duplicates in the service.
