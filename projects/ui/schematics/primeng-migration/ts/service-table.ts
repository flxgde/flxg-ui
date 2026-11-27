import * as ts from 'typescript';
import { todos as todoTable } from '../mapping';

export interface Service {
  /** TODO id of the injection site (a field, `inject(...)` in a field or constructor). */
  id: string;
  /** `false`: the injection itself gets no TODO (only the members do). */
  injectionTodo?: boolean;
  /** Methods that get a TODO at the call; the value is the TODO text. Call sites may be methods: no bare `inject()`. */
  methods: Record<string, string>;
  /** Members (property accesses) that have no equivalent: every member not in `supported` gets a TODO. */
  members?: { supported: string[]; texts: Record<string, string>; fallback: string };
  /** Replacement that is provided in root, `undefined` when `providers` needs no TODO. */
  provided?: string;
}

export const SERVICES: Record<string, Service> = {
  'toast-service': {
    id: 'toast-service',
    methods: {
      add: 'Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method.',
      addAll:
        'Replace `MessageService.addAll([...])` by one `this.toast.success(summary, detail)` call per message; declare the field `private readonly toast = inject(FxToast)`.',
      clear:
        'Replace `MessageService.clear()` by `this.toast.clear()`; declare the field `private readonly toast = inject(FxToast)`.',
    },
    provided: 'FxToast',
  },
  'confirm-service': {
    id: 'confirm-service',
    methods: {
      confirm:
        'Replace `ConfirmationService.confirm({ accept, reject })` by `if (await this.confirm.confirm({ message, header }))`; declare the field `private readonly confirm = inject(FxConfirm)`, `inject()` throws in a method.',
    },
    provided: 'FxConfirm',
  },
  'dialog-service': {
    id: 'dialog-service',
    methods: {
      open: 'Replace `DialogService.open(Comp, { data, header })` by `this.dialog.open(Comp, { data })`; the header lives in the component. Declare the field `private readonly dialog = inject(FxDialog)`, `inject()` throws in a method.',
    },
    provided: 'FxDialog',
  },
  'dialog-config': { id: 'dialog-config', methods: {} },
  'dialog-ref': {
    id: 'dialog-ref',
    injectionTodo: false,
    methods: {},
    members: {
      supported: ['close', 'closed', 'result', 'isOpen'],
      texts: {
        onClose:
          '`ref.onClose.subscribe(r => …)` becomes `const r = await ref.closed` (resolves after the leave animation) or the `ref.result` signal.',
      },
      fallback:
        '`FxDialogRef` has only `close(result)`, `closed`, `result` and `isOpen`: this PrimeNG member has no equivalent.',
    },
  },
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
