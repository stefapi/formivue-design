## Track reads during rendering

`observer` wraps a Vue component. When its render reads `form.values.city`, an observable city change schedules a new render. A string copied into a constant at the start of `setup` stays a snapshot. Move the read into the render function so it is recorded on each pass.

Call `useObserver` in the active component’s `setup`. It installs read tracking and releases it before unmount. Use the hook when you own the component, or the wrapper when composing existing components. One tracking mechanism is sufficient for a given render.

## Control update timing

The `scheduler` option receives the update function. If you defer it to a microtask, allow it to run before checking the DOM. In tests, also wait for Vue’s next tick. A model value that is current while the screen is stale often indicates a read outside render or an update still pending.
