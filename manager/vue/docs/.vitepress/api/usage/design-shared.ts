// Compare pointer coordinates with a canvas rectangle and cache the result for a node.
// Comparer la position du pointeur à un rectangle du canevas et mettre le résultat en cache pour un nœud.
import {
  Point,
  Rect,
  LRUMap,
  isPointInRect,
  getRectPoints,
  calcDistanceOfPointToRect,
  calcRelativeOfPointToRect,
  calcEdgeLinesOfRect,
} from '@formivue-design/shared'
const pointer = new Point(24, 16)
const rect = new Rect(0, 0, 120, 40)
const cache = new LRUMap<string, boolean>(10)
cache.set('city', isPointInRect(pointer, rect))
if (cache.has('city')) console.log(cache.get('city')) // true
console.log(getRectPoints(rect), calcEdgeLinesOfRect(rect))
console.log(
  calcDistanceOfPointToRect(pointer, rect),
  calcRelativeOfPointToRect(pointer, rect),
)
cache.delete('city')
cache.clear()
