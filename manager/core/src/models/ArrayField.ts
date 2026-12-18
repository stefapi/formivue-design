import { isArr, move } from '@formivue/shared'
import { action, reaction } from '@formivue/reactive'
import {
  spliceArrayState,
  exchangeArrayState,
  cleanupArrayChildren,
} from '../shared/internals'
import { Field } from './Field'
import { Form } from './Form'
import { JSXComponent, IFieldProps, FormPathPattern } from '../types'

const hasIndex = (values: unknown, index: number) =>
  isArr(values) &&
  Number.isInteger(index) &&
  index >= 0 &&
  index < values.length

type ArrayInputOperation =
  | { action: 'insert'; index: number; items: unknown[] }
  | { action: 'remove'; index: number }
  | { action: 'move'; index: number; to: number }

export class ArrayField<
  Decorator extends JSXComponent = any,
  Component extends JSXComponent = any,
> extends Field<Decorator, Component, any, any[]> {
  displayName = 'ArrayField'

  constructor(
    address: FormPathPattern,
    props: IFieldProps<Decorator, Component>,
    form: Form,
    designable: boolean,
  ) {
    super(address, props, form, designable)
    this.makeAutoCleanable()
  }

  protected makeAutoCleanable() {
    this.disposers.push(
      reaction(
        () => this.value?.length,
        (newLength, oldLength) => {
          if (oldLength && !newLength) {
            cleanupArrayChildren(this, 0)
          } else if (newLength < oldLength) {
            cleanupArrayChildren(this, newLength)
          }
        },
      ),
    )
  }

  private operation?: ArrayInputOperation

  /** Structural change associated with the synchronous input notification. */
  get inputOperation() {
    return this.operation
  }

  private notifyOperation(operation: ArrayInputOperation) {
    const previous = this.operation
    this.operation = operation
    try {
      return this.onInput(this.value)
    } finally {
      this.operation = previous
    }
  }

  push = (...items: any[]) => {
    return action(() => {
      if (!isArr(this.value)) {
        this.value = []
      }
      this.value.push(...items)
      return this.notifyOperation({
        action: 'insert',
        index: this.value.length - items.length,
        items,
      })
    })
  }

  pop = () => {
    if (isArr(this.value)) return this.remove(this.value.length - 1)
  }

  insert = (index: number, ...items: any[]) => {
    return action(() => {
      if (!isArr(this.value)) {
        this.value = []
      }
      if (items.length === 0) {
        return
      }
      this.spliceValue(index, 0, items)
      return this.notifyOperation({ action: 'insert', index, items })
    })
  }

  remove = (index: number) => {
    if (!hasIndex(this.value, index)) return
    return action(() => {
      this.spliceValue(index, 1)
      return this.notifyOperation({ action: 'remove', index })
    })
  }

  shift = () => this.remove(0)

  unshift = (...items: any[]) => {
    return action(() => {
      if (!isArr(this.value)) {
        this.value = []
      }
      spliceArrayState(this, {
        startIndex: 0,
        insertCount: items.length,
      })
      this.value.unshift(...items)
      return this.notifyOperation({ action: 'insert', index: 0, items })
    })
  }

  move = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      !hasIndex(this.value, fromIndex) ||
      !hasIndex(this.value, toIndex)
    )
      return
    return action(() => {
      this.moveValue(fromIndex, toIndex)
      return this.notifyOperation({
        action: 'move',
        index: fromIndex,
        to: toIndex,
      })
    })
  }

  /** Synchronize data and field addresses without emitting a user input event. */
  spliceValue = (
    startIndex: number,
    deleteCount: number,
    items: any[] = [],
  ) => {
    action(() => {
      spliceArrayState(this, {
        startIndex,
        deleteCount,
        insertCount: items.length,
      })
      this.value.splice(startIndex, deleteCount, ...items)
    })
  }

  moveValue = (fromIndex: number, toIndex: number) => {
    action(() => {
      move(this.value, fromIndex, toIndex)
      exchangeArrayState(this, { fromIndex, toIndex })
    })
  }

  moveUp = (index: number) => {
    if (!isArr(this.value)) return
    return this.move(index, index - 1 < 0 ? this.value.length - 1 : index - 1)
  }

  moveDown = (index: number) => {
    if (!isArr(this.value)) return
    return this.move(index, index + 1 >= this.value.length ? 0 : index + 1)
  }
}
