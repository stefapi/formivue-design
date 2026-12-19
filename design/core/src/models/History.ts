import { define, observable, action } from '@formivue/reactive'

export interface IHistoryProps<T> {
  onPush?: (item: T) => void
  onRedo?: (item: T) => void
  onUndo?: (item: T) => void
  onGoto?: (item: T) => void
}

export interface HistoryItem<T> {
  data: T
  type?: string
  timestamp: number
}

export interface ISerializable {
  from(json: any): void // import data
  serialize(): any // serialize the model for history storage
}

export class History<T extends ISerializable = any> {
  context: ISerializable
  props: IHistoryProps<HistoryItem<T>>
  current = 0
  history: HistoryItem<T>[] = []
  updateTimer = null
  maxSize = 100
  locking = false
  constructor(context: T, props?: IHistoryProps<HistoryItem<T>>) {
    this.context = context
    this.props = props
    this.push()
    this.makeObservable()
  }

  makeObservable() {
    define(this, {
      current: observable.ref,
      history: observable.shallow,
      push: action,
      undo: action,
      redo: action,
      goTo: action,
      clear: action,
    })
  }

  list() {
    return this.history
  }

  push(type?: string) {
    if (this.locking) return
    if (this.current < this.history.length - 1) {
      this.history = this.history.slice(0, this.current + 1)
    }
    const item = {
      data: this.context.serialize(),
      timestamp: Date.now(),
      type,
    }
    this.current = this.history.length
    this.history.push(item)
    const overSizeCount = this.history.length - this.maxSize
    if (overSizeCount > 0) {
      this.history.splice(0, overSizeCount)
      this.current = this.history.length - 1
    }
    if (this.props?.onPush) {
      this.props.onPush(item)
    }
  }

  get allowUndo() {
    return this.history.length > 0 && this.current - 1 >= 0
  }

  get allowRedo() {
    return this.history.length > this.current + 1
  }

  /** Let a linked document validate and restore the whole jump before the canvas moves. */
  private navigationGuard?: (from: number, to: number) => boolean

  guardNavigation(guard: (from: number, to: number) => boolean) {
    if (this.navigationGuard) throw new Error('History already linked')
    this.navigationGuard = guard
    return () => {
      if (this.navigationGuard === guard) this.navigationGuard = undefined
    }
  }

  private restore(index: number, notify: keyof IHistoryProps<HistoryItem<T>>) {
    const item = this.history[index]
    if (!item || this.locking) return
    this.locking = true
    try {
      if (this.navigationGuard?.(this.current, index) === false) return
      this.context.from(item.data)
      this.current = index
    } finally {
      this.locking = false
    }
    this.props?.[notify]?.(item)
  }

  redo() {
    if (this.allowRedo) this.restore(this.current + 1, 'onRedo')
  }

  undo() {
    if (this.allowUndo) this.restore(this.current - 1, 'onUndo')
  }

  goTo(index: number) {
    this.restore(index, 'onGoto')
  }

  clear() {
    this.history = []
    this.current = 0
  }
}
