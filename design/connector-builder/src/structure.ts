import { describeBody, type BodyDetails } from './bodySession'
import {
  validateConnectorBody,
  type ConnectorJsonBody,
  type ConnectorBodyNode,
  type ConnectorFormatBody,
  type ConnectorPart,
} from '@formivue/connectors'
import type {
  StructureAdapter,
  StructureSessionAdapter,
  StructureIssue,
  StructureChild,
  StructureDescriptor,
  StructureSlot,
} from '@formivue-design/structure-editor'

export const connectorBodyAdapter: StructureAdapter<
  ConnectorJsonBody,
  void,
  BodyDetails
> = {
  id: 'connector-body',
  rootPath: ['value'],
  describe(body) {
    validateConnectorBody(body)
    function visit(
      value: ConnectorBodyNode,
      slot: StructureSlot,
      rowDepth: number,
      canOmit: boolean,
    ): StructureDescriptor<BodyDetails> {
      const children: StructureChild<BodyDetails>[] = []
      function fixed(
        name: string,
        node: ConnectorBodyNode,
        depth = rowDepth,
        optional = false,
      ) {
        const child = {
          kind: 'fixed',
          name,
          optional: name === 'else' && optional,
        } as const
        children.push({ slot: child, ...visit(node, child, depth, optional) })
      }
      switch (value.kind) {
        case 'array':
          value.items.forEach((node, index) => {
            const child = { kind: 'item', index, collection: 'items' } as const
            children.push({
              slot: child,
              ...visit(node, child, rowDepth, true),
            })
          })
          break
        case 'object':
          for (const [name, node] of Object.entries(value.properties)) {
            const child = {
              kind: 'property',
              name,
              collection: 'properties',
            } as const
            children.push({
              slot: child,
              ...visit(node, child, rowDepth, true),
            })
          }
          break
        case 'map':
          fixed('source', value.source)
          fixed('template', value.template, rowDepth + 1, true)
          break
        case 'if':
        case 'formula':
          fixed('left', value.left)
          fixed('right', value.right)
          if (value.kind === 'if') {
            fixed('then', value.then, rowDepth, canOmit)
            if (value.else) fixed('else', value.else, rowDepth, canOmit)
          }
          break
      }
      const kind =
        value.kind === 'literal'
          ? value.value === null
            ? 'null'
            : typeof value.value
          : value.kind
      return {
        ...describeBody(
          kind,
          slot,
          rowDepth,
          canOmit,
          value.kind === 'if' && !!value.else,
        ),
        children,
      }
    }
    return visit(body.value, { kind: 'root' }, 0, false)
  },
}

type FormBody = Extract<ConnectorFormatBody, { parts: unknown }>
function partDescriptor(part: ConnectorPart): StructureDescriptor {
  return {
    kind: part.kind,
    label: part.name,
    capabilities: [
      'edit',
      'changeType',
      'remove',
      'inspect',
      'duplicate',
      'reorder',
    ],
  }
}
function formDescriptor(kind: FormBody['kind']): StructureDescriptor {
  return { kind, capabilities: ['expand', 'add', 'inspect'] }
}
export const formDataAdapter: StructureAdapter<FormBody> = {
  id: 'form-data',
  describe(body) {
    validateConnectorBody(body)
    return {
      ...formDescriptor(body.kind),
      children: body.parts.map((part, index) => ({
        ...partDescriptor(part),
        slot: { kind: 'item', collection: 'parts', index },
      })),
    }
  },
}

// Keep incomplete part names and bindings local until the runtime accepts the whole form.
export const formDataSessionAdapter: StructureSessionAdapter<
  FormBody,
  ConnectorPart | FormBody['kind'],
  { bindingError: (part: ConnectorPart) => string } | undefined
> = {
  open(body, context) {
    // Parameter conversion can supply incomplete rows. The editor refreshes before displaying them.
    if (!context) validateConnectorBody(body)
    return {
      value: body.kind,
      children: body.parts.map((value, index) => ({
        value,
        slot: { kind: 'item', collection: 'parts', index },
      })),
    }
  },
  describeNode({ value }) {
    return typeof value === 'string'
      ? formDescriptor(value)
      : partDescriptor(value)
  },
  validate(root, previous, command, context, { before }) {
    if (command.type === 'edit') {
      const old = before.children.find(
        (child) => child.id === command.id,
      )?.value
      if (
        typeof old !== 'object' ||
        typeof command.value !== 'object' ||
        old.kind !== command.value.kind
      )
        return { status: 'rejected', reason: 'use-change-type' }
    }
    const parts: ConnectorPart[] = []
    for (const { slot, value, children } of root.children) {
      if (
        slot.kind !== 'item' ||
        slot.collection !== 'parts' ||
        children.length ||
        typeof value === 'string'
      )
        return { status: 'rejected', reason: 'invalid-part' }
      parts.push(value)
    }
    const document = { kind: previous.kind, parts }
    try {
      validateConnectorBody(document)
      if (context) {
        const issues: StructureIssue[] = []
        parts.forEach((part, index) => {
          const message = context.bindingError(part)
          if (message)
            issues.push({
              id: root.children[index].id,
              code: 'invalid-binding',
              severity: 'error',
              message,
              field: 'path',
            })
        })
        if (issues.length) return { status: 'draft', issues }
      }
      return { status: 'valid', document }
    } catch (error) {
      // An earlier invalid row can survive edits to another part. Locate issues
      // by validating each row, keeping cross-row conflicts at the form level.
      const issues: StructureIssue[] = []
      function report(id: string, cause: unknown) {
        const message =
          cause instanceof Error ? cause.message : 'Invalid form body'
        // Only known single-part diagnostics identify a control. Cross-part errors stay on the form.
        const field =
          message === 'Invalid form name'
            ? 'name'
            : message === 'Invalid form field'
              ? 'path'
              : message === 'Invalid form literal'
                ? 'value'
                : undefined
        issues.push({
          id,
          severity: 'error',
          code: 'invalid-form',
          message,
          field,
        })
      }
      parts.forEach((part, index) => {
        try {
          validateConnectorBody({ kind: previous.kind, parts: [part] })
        } catch (cause) {
          report(root.children[index].id, cause)
        }
      })
      if (!issues.length) report(root.id, error)
      return { status: 'draft', issues }
    }
  },
}
