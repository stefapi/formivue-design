import type { SchemaReaction, SchemaReactions } from '@formivue/json-schema'

/** One object in the runtime protocol, including its extension keys. */
export type IReaction = Extract<SchemaReaction, { dependencies?: unknown }>

/** Legacy scope expressions are also accepted by the runtime compiler. */
export type ReactionInput =
  SchemaReactions | string | (SchemaReaction | string)[]

/** Only the fields owned by the current dialog. Rows can be incomplete. */
export interface ReactionDraft {
  dependencies?: Exclude<
    Extract<IReaction['dependencies'], unknown[]>[number],
    string
  >[]
  fulfill?: { state?: Record<string, string>; run?: string }
}

export type ReactionCompatibility =
  | { mode: 'editable'; partial: boolean }
  | {
      mode: 'preserve'
      reason:
        | 'multiple'
        | 'function'
        | 'expression'
        | 'dependencies'
        | 'state'
        | 'unsupported'
    }
