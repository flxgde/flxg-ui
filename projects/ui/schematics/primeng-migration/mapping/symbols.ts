import type { SymbolMapping } from './types';

/** Types and services of `primeng/api` and `primeng/dynamicdialog`; checked against primeng@21.1.10. */
export const symbols: SymbolMapping[] = [
  // `MenuItem` is always renamed; the TODO is only emitted in files that also use `p-breadcrumb`.
  {
    replace: 'MenuItem',
    from: 'primeng/api',
    to: '@flxg/ui/menu',
    replaceWith: 'FxMenuItem',
    todo: 'menuitem-breadcrumb',
  },
  { replace: 'SelectItem', from: 'primeng/api', to: null, replaceWith: null, todo: 'selectitem' },
  // MIGRATION.md names `OrgChartNode`; PrimeNG 21 itself uses `TreeNode`, so the import path is a guess.
  {
    replace: 'OrgChartNode',
    from: 'primeng/organizationchart',
    to: '@flxg/ui',
    replaceWith: 'FxTreeNode',
  },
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
