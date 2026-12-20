import type { InjectionKey } from 'vue'
import type { RuleDocument } from '@formivue/rules'
import type { ReactionWriter } from '@formivue/json-schema'

export const ReactionRulesKey: InjectionKey<() => RuleDocument | undefined> =
  Symbol()

export function ruleWriters(doc?: RuleDocument): ReactionWriter[] {
  function reads(value: unknown): string[] {
    if (!value || typeof value !== 'object') return []
    return Object.entries(value).flatMap(([key, item]) =>
      key === 'field' && typeof item === 'string' ? [item] : reads(item),
    )
  }
  const properties = new Map([
    ['setVisible', 'visible'],
    ['setRequired', 'required'],
    ['setReadOnly', 'readOnly'],
    ['setValue', 'value'],
  ])
  return (
    doc?.rules.flatMap((rule) => {
      if (rule.enabled === false || rule.mode === 'manual') return []
      const condition = reads(rule.when)
      return [...rule.then, ...(rule.else ?? [])].flatMap((action) => {
        const property = properties.get(action.action)
        return property
          ? [
              {
                id: '⚑ ' + rule.name + ' (' + rule.id + ')',
                target: action.target,
                property,
                inputs: [...condition, ...reads(action.value)],
              },
            ]
          : []
      })
    }) ?? []
  )
}
