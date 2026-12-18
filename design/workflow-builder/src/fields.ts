export interface WorkflowField {
  path: string
  label?: string
  type?: 'number' | 'string' | 'boolean'
}

export interface WorkflowResources {
  rule: readonly { id: string; name: string }[]
  connector: readonly { id: string; name: string }[]
}
