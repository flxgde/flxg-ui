import * as ts from 'typescript';
import { todos as todoTable } from '../mapping';

export interface Service {
  /** TODO id of the injection (and of the default call). */
  id: string;
  /** Methods that get a TODO; the value is the TODO text (default: the text of `id`). */
  methods: Record<string, string | undefined>;
  /** Replacement that is provided in root, `undefined` when `providers` needs no TODO. */
  provided?: string;
}

export const SERVICES: Record<string, Service> = {
  'toast-service': {
    id: 'toast-service',
    methods: {
      add: undefined,
      addAll: undefined,
      clear: 'Replace `MessageService.clear()` by `inject(FxToast).clear()`.',
    },
    provided: 'FxToast',
  },
  'confirm-service': {
    id: 'confirm-service',
    methods: { confirm: undefined },
    provided: 'FxConfirm',
  },
  'dialog-service': { id: 'dialog-service', methods: { open: undefined }, provided: 'FxDialog' },
  'dialog-config': { id: 'dialog-config', methods: {} },
};

export const todoText = (id: string): string =>
  todoTable.find((todo) => todo.id === id)?.text ?? id;

const BLOCKS = [
  ts.SyntaxKind.Block,
  ts.SyntaxKind.SourceFile,
  ts.SyntaxKind.CaseClause,
  ts.SyntaxKind.DefaultClause,
  ts.SyntaxKind.ModuleBlock,
  ts.SyntaxKind.ClassDeclaration,
  ts.SyntaxKind.ClassExpression,
];

/** The statement or class member that contains `node`; the TODO goes above it. */
export function anchorOf(node: ts.Node): ts.Node {
  let current = node;
  while (!BLOCKS.includes(current.parent.kind)) current = current.parent;
  return current;
}
