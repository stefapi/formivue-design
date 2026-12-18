# Utilitaires, chemins et grilles

## `@formivue/shared`

`@formivue/shared` rassemble les fonctions communes du moteur et réexporte les chemins de `@formivue/path`.

- **Tableaux** — `toArr`, `each`, `map`, `reduce`, `every`, `some`, `find`,
  `findIndex`, `includes`, `move`.
- **Casse** — `lowerCase`, `upperCase`, `camelCase`, `pascalCase`,
  `paramCase`.
- **Tests de type** — `isArr`, `isFn`, `isStr`, `isBool`, `isNum`, `isObj`,
  `isPlainObj`, `isMap`, `isSet`, `isWeakMap`, `isWeakSet`,
  `isNumberLike`, `isRegExp`, `isHTMLElement`, `getType`.
- **Copie, comparaison et valeurs vides** — `clone`, `shallowClone`, `isEqual`,
  `isUndef`, `isValid`, `isEmpty`, `stringLength`.
- **Fusion et valeurs par défaut** — `merge` (deepmerge), `lazyMerge`, `defaults`.
- **Divers** — `deprecate(fn, message)`, `uid(len?)`,
  `globalThisPolyfill`, `instOf`, `Subscribable`,
  `applyMiddleware`/`IMiddleware`.

## `@formivue/path` — `FormPath`

`query`, `setValuesIn` et les effets utilisent la même syntaxe de chemins et de motifs.

Les accesseurs suivent uniquement les propriétés propres, y compris pour les chemins déstructurés. Ils ignorent les chemins contenant `__proto__`, `prototype` ou `constructor`.

```ts
import { FormPath } from '@formivue/shared' // réexporté par le moteur et Vue

FormPath.parse('users.*.email') // joker
FormPath.match('*(users)') // groupe d’alias pour field.address et field.path
FormPath.getIn(values, 'users.0.name')
FormPath.setIn(values, 'users.0.name', 'Jane')
FormPath.existIn(values, 'users.0.name')
FormPath.ensureIn(values, 'users.0.status', 'active')
FormPath.deleteIn(values, 'users.0.status')
```

Instance: `concat`, `slice`, `push`, `pop`, `splice`, `parent`, `includes`,
`match`, `matchAliasGroup`, `forEach/map/reduce`, `getIn/setIn/deleteIn`,
`ensureIn`, `existIn`. Properties: `entire`, `segments`,
`isMatchPattern`, `isWildMatchPattern`, `isRegExp`,
`haveRelativePattern`, `haveExcludePattern`, `matchScore`.

## `@formivue/grid`

`FormGrid` utilise la largeur du conteneur pour recalculer la propriété CSS `grid-template-columns`.

```ts
import { Grid } from '@formivue/grid'

const grid = new Grid({
  maxColumns: [3, 5, 6], // par seuil
  minColumns: 2,
  maxWidth: 300,
  minWidth: 100,
  columnGap: 8,
  rowGap: 4,
  colWrap: true,
  breakpoints: [720, 1280, 1920], // valeurs par défaut
  strictAutoFit: false,
  shouldVisible(node, grid) {
    return true
  },
  onDigest(grid) {
    /* layout re-computed */
  },
  onInitialized(grid) {},
})

const dispose = grid.connect(containerElement) // ResizeObserver natif
const columns = grid.templateColumns
```

Chaque `GridNode` expose `index`, `visible`, `column`, `row`, `span`, `originSpan` et `element`. `Grid.id(options)` sérialise les options.
