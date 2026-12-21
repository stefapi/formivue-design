## Calculate a drop area

`Point` takes pointer coordinates and `Rect` takes the rectangle’s origin, width and height. Express both in the same coordinate system. If selection drifts after scrolling, check whether client coordinates are being compared with a position already adjusted for scroll.

`isPointInRect` tests containment. Compare distances from `calcDistanceOfPointToRect` when several zones compete. `calcEdgeLinesOfRect` supplies the edges used for alignment. Measure again after zooming or resizing the canvas.

## Bound the canvas cache

`LRUMap` bounds the number of entries retained. Use node identity as the key instead of current position. `lruMap.delete` invalidates one measurement and `lruMap.clear` suits document replacement. The capacity limit cannot detect geometry changes on its own.
