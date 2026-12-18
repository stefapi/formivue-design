import type { WorkflowSimulationStore } from '@formivue-design/workflow-builder/simulation'

// Access storage only inside operations so a blocked browser store cannot
// prevent the designer from opening. Each named save has its own entry.
export function localWorkflowSimulations(
  profile: string,
): WorkflowSimulationStore {
  const prefix = 'formivue-workflow-simulation:' + profile + ':'
  return {
    list() {
      const names: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key?.startsWith(prefix)) names.push(key.slice(prefix.length))
      }
      return names
    },
    read: (name) => localStorage.getItem(prefix + name),
    write: (name, source) => localStorage.setItem(prefix + name, source),
    remove: (name) => localStorage.removeItem(prefix + name),
  }
}
