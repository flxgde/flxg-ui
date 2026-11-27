import type { SymbolMapping } from './types';

/** Types and services of `primeng/api` and `primeng/dynamicdialog`; checked against primeng@21.1.10. */
export const symbols: SymbolMapping[] = [
  { replace: 'MenuItem', from: 'primeng/api', to: '@flxg/ui/menu', replaceWith: 'FxMenuItem' },
  { replace: 'TreeNode', from: 'primeng/api', to: '@flxg/ui', replaceWith: 'FxTreeNode' },
  // Services stay in the code (decision 3: v1 only reports them with the target snippet).
  {
    replace: 'MessageService',
    from: 'primeng/api',
    to: null,
    replaceWith: null,
    todo: 'toast-service',
  },
  {
    replace: 'ConfirmationService',
    from: 'primeng/api',
    to: null,
    replaceWith: null,
    todo: 'confirm-service',
  },
  {
    replace: 'DialogService',
    from: 'primeng/dynamicdialog',
    to: null,
    replaceWith: null,
    todo: 'dialog-service',
  },
  {
    replace: 'DynamicDialogRef',
    from: 'primeng/dynamicdialog',
    to: '@flxg/ui/dialog',
    replaceWith: 'FxDialogRef',
  },
  {
    replace: 'DynamicDialogConfig',
    from: 'primeng/dynamicdialog',
    to: null,
    replaceWith: null,
    todo: 'dialog-config',
  },
];
