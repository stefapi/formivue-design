## Measure a mounted container

`Grid` computes a layout from a container’s width and direct children. Construct the grid with column constraints and call `grid.connect` after mounting the element. While width is zero, `templateColumns` is empty. If a tab starts hidden, check the measurement after opening it.

`columnGap` consumes some of the available width between columns. At 620 pixels, three 200-pixel columns with two 16-pixel gaps require 632 pixels. If the grid falls back to two columns, check gaps first, then `minWidth`, `maxColumns` and the active breakpoint settings.

## Consume measurements

`onInitialized` concerns the first layout. Use `onDigest` to read columns after recomputation. When managing the DOM yourself, apply `grid.templateColumns` to the corresponding CSS property and keep gaps consistent. Keep the connection’s return function to release observers when the container changes.
