// Normalize column names and project prices into a new array without changing the source.
// Normaliser les noms de colonnes et calculer un nouveau tableau de prix sans modifier la source.
import {
  camelCase,
  pascalCase,
  paramCase,
  each,
  map,
  find,
  isNum,
  isStr,
  isArr,
  isPlainObj,
  uid,
} from '@formivue/shared'
const name = 'unit price'
if (isStr(name)) console.log(camelCase(name), pascalCase(name), paramCase(name))
const prices = [12, 15, 20]
if (isArr(prices))
  each(prices, (price) => {
    console.log(price)
  })
const totals = map(prices, (price) => price * 2)
console.log(
  find(totals, (price) => price > 25),
  isNum(totals[0]),
)
const item = { id: uid(8), prices }
console.log(isPlainObj(item))
