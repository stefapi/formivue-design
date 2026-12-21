## Define a conditional route

`createFormFlow` checks step identifiers and destinations. Each ID must be unique and nonempty. The first branch whose `path` contains exactly the `equals` value wins. The number `1` and the string `"1"` can therefore follow different routes. With no matching branch, `next` selects the destination, omission follows array order and `null` ends the route.

`scope` limits control addresses, including layout containers. `fields` adds validation patterns. For a delivery step, target the address and carrier choice. Leave payment fields to their own step so an empty payment field cannot block delivery.

## Drive navigation buttons

`flow.next` and `flow.goTo` are asynchronous. Disable competing controls during `pending`. If the promise returns `false`, read `current`, `route` and `errors` before moving focus. A changed answer may have removed the destination from the route. `flow.back` immediately returns a boolean and can refuse to go back during processing.

`flow.finish` is for the final step. Supply the callback that handles validated values, then read `completed` to display confirmation. If you need to share a decision with an approver and resume later, pass the values to an `@formivue/workflow` instance.
